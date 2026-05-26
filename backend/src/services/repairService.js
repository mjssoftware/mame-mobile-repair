const Repair = require('../models/Repair');
const Customer = require('../models/Customer');
const logger = require('../config/logger');

class RepairService {
  async createRepairWithCustomer(repairData, customerData) {
    try {
      // Find or create customer
      let customer = await Customer.findByPhone(customerData.phone);
      
      if (!customer) {
        customer = await Customer.create(customerData);
      }
      
      // Create repair linked to customer
      const repair = await Repair.create({
        ...repairData,
        customer_id: customer.id
      });
      
      return { repair, customer };
    } catch (error) {
      logger.error('Error in RepairService.createRepairWithCustomer:', error);
      throw error;
    }
  }
  
  async generateReport(startDate, endDate) {
    try {
      const repairs = await Repair.findAll({
        startDate,
        endDate,
        sortBy: 'created_at',
        sortOrder: 'ASC'
      });
      
      const summary = {
        total_repairs: repairs.length,
        completed: repairs.filter(r => r.status === 'completed').length,
        pending: repairs.filter(r => r.status === 'pending').length,
        in_progress: repairs.filter(r => r.status === 'in-progress').length,
        total_revenue: repairs.reduce((sum, r) => sum + (r.final_cost || 0), 0),
        average_repair_time: this.calculateAverageRepairTime(repairs)
      };
      
      return { summary, repairs };
    } catch (error) {
      logger.error('Error in RepairService.generateReport:', error);
      throw error;
    }
  }
  
  calculateAverageRepairTime(repairs) {
    const completedRepairs = repairs.filter(r => r.completed_at && r.created_at);
    if (completedRepairs.length === 0) return 0;
    
    const totalTime = completedRepairs.reduce((sum, repair) => {
      const created = new Date(repair.created_at);
      const completed = new Date(repair.completed_at);
      const days = (completed - created) / (1000 * 60 * 60 * 24);
      return sum + days;
    }, 0);
    
    return totalTime / completedRepairs.length;
  }
}

module.exports = new RepairService();