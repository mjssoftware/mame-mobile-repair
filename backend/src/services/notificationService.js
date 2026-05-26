const logger = require('../config/logger');

class NotificationService {
    constructor() {
        // Initialize email transporter if configured
        this.initEmailService();
    }

    initEmailService() {
        // This is a placeholder - implement with nodemailer if needed
        this.emailEnabled = process.env.SMTP_HOST ? true : false;
        logger.info(`Email notifications ${this.emailEnabled ? 'enabled' : 'disabled'}`);
    }

    async sendSMS(phoneNumber, message) {
        // Implement SMS service (Twilio, etc.)
        logger.info(`SMS to ${phoneNumber}: ${message}`);
        return { success: true, message: 'SMS sent successfully' };
    }

    async sendEmail(to, subject, body) {
        // Implement email service (Nodemailer)
        if (!this.emailEnabled) {
            logger.warn('Email service not configured');
            return { success: false, message: 'Email service not configured' };
        }
        
        logger.info(`Email to ${to}: ${subject}`);
        return { success: true, message: 'Email sent successfully' };
    }

    async sendRepairStatusUpdate(repair, customer) {
        const message = `Your repair for ${repair.device_brand} ${repair.device_model} is now ${repair.status}`;
        
        // Send SMS
        if (customer.phone) {
            await this.sendSMS(customer.phone, message);
        }
        
        // Send Email
        if (customer.email) {
            await this.sendEmail(
                customer.email,
                `Repair Status Update - ${repair.id}`,
                `<h3>Hello ${customer.name},</h3><p>${message}</p><p>Thank you for choosing us!</p>`
            );
        }
    }

    async sendRepairReadyNotification(repair, customer) {
        const message = `Your device ${repair.device_brand} ${repair.device_model} is ready for pickup!`;
        
        if (customer.phone) {
            await this.sendSMS(customer.phone, message);
        }
        
        if (customer.email) {
            await this.sendEmail(
                customer.email,
                `Device Ready for Pickup - ${repair.id}`,
                `<h3>Hello ${customer.name},</h3><p>${message}</p><p>Please visit our store to collect your device.</p>`
            );
        }
    }
}

module.exports = new NotificationService();