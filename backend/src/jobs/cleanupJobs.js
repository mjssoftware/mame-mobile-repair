const cron = require('node-cron');
const { db } = require('../config/database');
const logger = require('../config/logger');

class CleanupJobs {
    constructor() {
        this.initJobs();
    }
    
    initJobs() {
        // Run every day at 2 AM
        cron.schedule('0 2 * * *', async () => {
            logger.info('Running daily cleanup job');
            await this.cleanupOldStatusHistory();
            await this.backupDatabase();
        });
        
        // Run every Sunday at 3 AM
        cron.schedule('0 3 * * 0', async () => {
            logger.info('Running weekly cleanup job');
            await this.cleanupOldCompletedRepairs();
        });
    }
    
    async cleanupOldStatusHistory() {
        try {
            // Keep only last 3 months of status history
            const result = await db.runAsync(`
                DELETE FROM repair_status_history 
                WHERE changed_at < datetime('now', '-90 days')
            `);
            
            logger.info(`Cleaned up ${result.changes} old status history records`);
        } catch (error) {
            logger.error('Error cleaning up status history:', error);
        }
    }
    
    async cleanupOldCompletedRepairs() {
        try {
            // Archive completed repairs older than 6 months
            const result = await db.runAsync(`
                UPDATE repairs 
                SET status = 'archived' 
                WHERE status = 'completed' 
                AND completed_at < datetime('now', '-180 days')
            `);
            
            logger.info(`Archived ${result.changes} old completed repairs`);
        } catch (error) {
            logger.error('Error archiving old repairs:', error);
        }
    }
    
    async backupDatabase() {
        const fs = require('fs');
        const path = require('path');
        
        try {
            const backupDir = path.join(__dirname, '../../../database/backups');
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }
            
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const backupPath = path.join(backupDir, `repairs_backup_${timestamp}.db`);
            
            // Copy database file
            const sourceDb = path.join(__dirname, '../../../database/repairs.db');
            fs.copyFileSync(sourceDb, backupPath);
            
            logger.info(`Database backed up to ${backupPath}`);
            
            // Delete backups older than 30 days
            const files = fs.readdirSync(backupDir);
            const now = Date.now();
            files.forEach(file => {
                const filePath = path.join(backupDir, file);
                const stats = fs.statSync(filePath);
                if (now - stats.mtimeMs > 30 * 24 * 60 * 60 * 1000) {
                    fs.unlinkSync(filePath);
                    logger.info(`Deleted old backup: ${file}`);
                }
            });
        } catch (error) {
            logger.error('Error backing up database:', error);
        }
    }
}

module.exports = new CleanupJobs();