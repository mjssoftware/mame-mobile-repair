const { db } = require('../config/database');
const logger = require('../config/logger');
const AppError = require('../utils/AppError');

class Customer {
  static async findAll(filters = {}) {
    try {
      let query = 'SELECT * FROM customers WHERE 1=1';
      const params = [];
      
      if (filters.search) {
        query += ' AND (name LIKE ? OR phone LIKE ? OR email LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }
      
      query += ' ORDER BY created_at DESC';
      
      const rows = await db.allAsync(query, params);
      
      // Get repair count for each customer
      for (const customer of rows) {
        const repairCount = await db.getAsync(
          'SELECT COUNT(*) as count FROM repairs WHERE customer_id = ?',
          [customer.id]
        );
        customer.repair_count = repairCount.count;
      }
      
      return rows;
    } catch (error) {
      logger.error('Error in Customer.findAll:', error);
      throw new AppError('Failed to fetch customers', 500);
    }
  }
  
  static async findById(id) {
    try {
      const customer = await db.getAsync('SELECT * FROM customers WHERE id = ?', [id]);
      
      if (!customer) {
        throw new AppError('Customer not found', 404);
      }
      
      // Get customer's repair history
      const repairs = await db.allAsync(
        'SELECT * FROM repairs WHERE customer_id = ? ORDER BY created_at DESC',
        [id]
      );
      
      return { ...customer, repairs };
    } catch (error) {
      logger.error(`Error in Customer.findById(${id}):`, error);
      throw error;
    }
  }
  
  static async findByPhone(phone) {
    try {
      return await db.getAsync('SELECT * FROM customers WHERE phone = ?', [phone]);
    } catch (error) {
      logger.error(`Error in Customer.findByPhone(${phone}):`, error);
      throw new AppError('Failed to find customer', 500);
    }
  }
  
  static async create(customerData) {
    const { name, email, phone, address } = customerData;
    
    try {
      // Check if customer already exists
      const existing = await this.findByPhone(phone);
      if (existing) {
        throw new AppError('Customer with this phone number already exists', 400);
      }
      
      const result = await db.runAsync(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
      `, [name, email, phone, address]);
      
      return await this.findById(result.lastID);
    } catch (error) {
      logger.error('Error in Customer.create:', error);
      throw error;
    }
  }
  
  static async update(id, updates) {
    try {
      const allowedUpdates = ['name', 'email', 'phone', 'address'];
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
      
      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);
      
      await db.runAsync(`UPDATE customers SET ${fields.join(', ')} WHERE id = ?`, values);
      
      return await this.findById(id);
    } catch (error) {
      logger.error(`Error in Customer.update(${id}):`, error);
      throw error;
    }
  }
  
  static async delete(id) {
    try {
      // Check if customer has repairs
      const repairCount = await db.getAsync(
        'SELECT COUNT(*) as count FROM repairs WHERE customer_id = ?',
        [id]
      );
      
      if (repairCount.count > 0) {
        throw new AppError('Cannot delete customer with existing repairs', 400);
      }
      
      const result = await db.runAsync('DELETE FROM customers WHERE id = ?', [id]);
      
      if (result.changes === 0) {
        throw new AppError('Customer not found', 404);
      }
      
      return { success: true, message: 'Customer deleted successfully' };
    } catch (error) {
      logger.error(`Error in Customer.delete(${id}):`, error);
      throw error;
    }
  }
}

module.exports = Customer;