const { db } = require('../config/database');
const logger = require('../config/logger');
const AppError = require('../utils/AppError');

class Repair {
  static async findAll(filters = {}) {
    try {
      let query = `
        SELECT r.*, c.name as customer_name, c.phone as customer_phone, c.email as customer_email
        FROM repairs r
        LEFT JOIN customers c ON r.customer_id = c.id
        WHERE 1=1
      `;
      const params = [];
      
      if (filters.status) {
        query += ' AND r.status = ?';
        params.push(filters.status);
      }
      
      if (filters.priority) {
        query += ' AND r.priority = ?';
        params.push(filters.priority);
      }
      
      if (filters.customer_id) {
        query += ' AND r.customer_id = ?';
        params.push(filters.customer_id);
      }
      
      if (filters.search) {
        query += ' AND (c.name LIKE ? OR c.phone LIKE ? OR r.device_model LIKE ? OR r.imei_number LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      }
      
      // Sorting
      const sortBy = filters.sortBy || 'created_at';
      const sortOrder = filters.sortOrder || 'DESC';
      query += ` ORDER BY r.${sortBy} ${sortOrder}`;
      
      // Pagination
      if (filters.limit) {
        query += ` LIMIT ? OFFSET ?`;
        params.push(parseInt(filters.limit), parseInt(filters.offset) || 0);
      }
      
      const rows = await db.allAsync(query, params);
      return rows;
    } catch (error) {
      logger.error('Error in Repair.findAll:', error);
      throw new AppError('Failed to fetch repairs', 500);
    }
  }
  
  static async findById(id) {
    try {
      const query = `
        SELECT r.*, c.name as customer_name, c.phone as customer_phone, c.email as customer_email
        FROM repairs r
        LEFT JOIN customers c ON r.customer_id = c.id
        WHERE r.id = ?
      `;
      const repair = await db.getAsync(query, [id]);
      
      if (!repair) {
        throw new AppError('Repair not found', 404);
      }
      
      // Get status history
      const history = await db.allAsync(
        'SELECT * FROM repair_status_history WHERE repair_id = ? ORDER BY changed_at DESC',
        [id]
      );
      
      return { ...repair, status_history: history };
    } catch (error) {
      logger.error(`Error in Repair.findById(${id}):`, error);
      throw error;
    }
  }
  
  static async create(repairData) {
    const {
      customer_id, device_model, device_brand, imei_number,
      issue_description, accessories, password, estimated_cost,
      priority = 'normal', technician_notes
    } = repairData;
    
    try {
      const result = await db.runAsync(`
        INSERT INTO repairs (
          customer_id, device_model, device_brand, imei_number,
          issue_description, accessories, password, estimated_cost,
          priority, technician_notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `, [customer_id, device_model, device_brand, imei_number,
          issue_description, accessories, password, estimated_cost,
          priority, technician_notes]);
      
      // Log status change
      await this.logStatusChange(result.lastID, null, 'pending', 'system');
      
      return await this.findById(result.lastID);
    } catch (error) {
      logger.error('Error in Repair.create:', error);
      throw new AppError('Failed to create repair', 500);
    }
  }
  
  static async update(id, updates) {
    try {
      const allowedUpdates = [
        'device_model', 'device_brand', 'imei_number', 'issue_description',
        'accessories', 'password', 'estimated_cost', 'final_cost',
        'status', 'priority', 'technician_notes'
      ];
      
      const fields = [];
      const values = [];
      
      for (const [key, value] of Object.entries(updates)) {
        if (allowedUpdates.includes(key)) {
          fields.push(`${key} = ?`);
          values.push(value);
        }
      }
      
      if (fields.length === 0) {
        throw new AppError('No valid fields to update', 400);
      }
      
      // Add updated_at timestamp
      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);
      
      // If status is being updated to 'completed', set completed_at
      if (updates.status === 'completed') {
        fields.push('completed_at = CURRENT_TIMESTAMP');
      }
      
      // Get old status for history logging
      const oldRepair = await this.findById(id);
      
      await db.runAsync(`UPDATE repairs SET ${fields.join(', ')} WHERE id = ?`, values);
      
      // Log status change if status was updated
      if (updates.status && updates.status !== oldRepair.status) {
        await this.logStatusChange(id, oldRepair.status, updates.status, 'system');
      }
      
      return await this.findById(id);
    } catch (error) {
      logger.error(`Error in Repair.update(${id}):`, error);
      throw error;
    }
  }
  
  static async delete(id) {
    try {
      const result = await db.runAsync('DELETE FROM repairs WHERE id = ?', [id]);
      
      if (result.changes === 0) {
        throw new AppError('Repair not found', 404);
      }
      
      return { success: true, message: 'Repair deleted successfully' };
    } catch (error) {
      logger.error(`Error in Repair.delete(${id}):`, error);
      throw error;
    }
  }
  
  static async getDashboardStats() {
    try {
      const stats = {};
      
      // Total repairs
      const totalResult = await db.getAsync('SELECT COUNT(*) as total FROM repairs');
      stats.total_repairs = totalResult.total;
      
      // Repairs by status
      const statusResult = await db.allAsync(`
        SELECT status, COUNT(*) as count 
        FROM repairs 
        GROUP BY status
      `);
      stats.by_status = statusResult;
      
      // Today's repairs
      const todayResult = await db.getAsync(`
        SELECT COUNT(*) as count 
        FROM repairs 
        WHERE DATE(created_at) = DATE('now')
      `);
      stats.today_repairs = todayResult.count;
      
      // Revenue stats (completed repairs with final_cost)
      const revenueResult = await db.getAsync(`
        SELECT SUM(final_cost) as total_revenue, AVG(final_cost) as avg_revenue
        FROM repairs 
        WHERE status = 'completed' AND final_cost IS NOT NULL
      `);
      stats.total_revenue = revenueResult.total_revenue || 0;
      stats.average_revenue = revenueResult.avg_revenue || 0;
      
      // Recent repairs (last 5)
      stats.recent_repairs = await this.findAll({ limit: 5, sortBy: 'created_at', sortOrder: 'DESC' });
      
      return stats;
    } catch (error) {
      logger.error('Error in Repair.getDashboardStats:', error);
      throw new AppError('Failed to fetch dashboard stats', 500);
    }
  }
  
  static async logStatusChange(repairId, oldStatus, newStatus, changedBy) {
    try {
      await db.runAsync(`
        INSERT INTO repair_status_history (repair_id, old_status, new_status, changed_by)
        VALUES (?, ?, ?, ?)
      `, [repairId, oldStatus, newStatus, changedBy]);
    } catch (error) {
      logger.error('Error logging status change:', error);
    }
  }
}

module.exports = Repair;