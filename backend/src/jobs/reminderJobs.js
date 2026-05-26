const cron = require('node-cron');
const Repair = require('../models/Repair');
const Customer = require('../models/Customer');
const notificationService = require('../services/notificationService');
const logger = require('../config/logger');

class ReminderJobs {
    constructor() {
        this.initJobs();
    }
    
    initJobs() {
        // Run every day at 9 AM
        cron.schedule('0 9 * * *', async () => {
            logger.info('Running daily reminder job');
            await this.sendPendingRepairReminders();
        });
        
        // Run every hour for ready repairs
        cron.schedule('0 * * * *', async () => {
            logger.info('Running ready for pickup reminders');
            await this.sendReadyForPickupReminders();
        });
    }
    
    async sendPendingRepairReminders() {
        try {
            const pendingRepairs = await Repair.findAll({ status: 'pending' });
            
            for (const repair of pendingRepairs) {
                // Check if repair is pending for more than 3 days
                const createdDate = new Date(repair.created_at);
                const daysPending = (new Date() - createdDate) / (1000 * 60 * 60 * 24);
                
                if (daysPending >= 3 && daysPending < 4) {
                    if (repair.customer_id) {
                        const customer = await Customer.findById(repair.customer_id);
                        if (customer) {
                            await notificationService.sendSMS(
                                customer.phone,
                                `Reminder: Your device repair (${repair.device_brand} ${repair.device_model}) is still pending. We'll update you soon!`
                            );
                        }
                    }
                }
            }
        } catch (error) {
            logger.error('Error sending pending reminders:', error);
        }
    }
    
    async sendReadyForPickupReminders() {
        try {
            const readyRepairs = await Repair.findAll({ status: 'ready-for-pickup' });
            
            for (const repair of readyRepairs) {
                // Check if repair is ready for more than 2 days
                const updatedDate = new Date(repair.updated_at);
                const daysReady = (new Date() - updatedDate) / (1000 * 60 * 60 * 24);
                
                if (daysReady >= 2 && daysReady < 3) {
                    if (repair.customer_id) {
                        const customer = await Customer.findById(repair.customer_id);
                        if (customer) {
                            await notificationService.sendSMS(
                                customer.phone,
                                `URGENT: Your device ${repair.device_brand} ${repair.device_model} is ready for pickup. Please collect it soon!`
                            );
                        }
                    }
                }
            }
        } catch (error) {
            logger.error('Error sending pickup reminders:', error);
        }
    }
}

module.exports = new ReminderJobs();