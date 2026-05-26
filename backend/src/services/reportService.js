const Repair = require('../models/Repair');
const logger = require('../config/logger');

class ReportService {
    async generateDailyReport(date = new Date()) {
        try {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            
            const repairs = await Repair.findAll({
                startDate: startOfDay.toISOString(),
                endDate: endOfDay.toISOString()
            });
            
            const report = {
                date: startOfDay.toISOString().split('T')[0],
                summary: {
                    total_repairs: repairs.length,
                    completed: repairs.filter(r => r.status === 'completed').length,
                    pending: repairs.filter(r => r.status === 'pending').length,
                    in_progress: repairs.filter(r => r.status === 'in-progress').length,
                    cancelled: repairs.filter(r => r.status === 'cancelled').length,
                    total_revenue: repairs.reduce((sum, r) => sum + (r.final_cost || 0), 0),
                    average_repair_time: this.calculateAverageRepairTime(repairs)
                },
                repairs: repairs.map(r => ({
                    id: r.id,
                    customer_name: r.customer_name,
                    device: `${r.device_brand} ${r.device_model}`,
                    issue: r.issue_description,
                    status: r.status,
                    cost: r.final_cost,
                    created_at: r.created_at,
                    completed_at: r.completed_at
                }))
            };
            
            return report;
        } catch (error) {
            logger.error('Error generating daily report:', error);
            throw error;
        }
    }
    
    async generateMonthlyReport(year, month) {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59);
            
            const repairs = await Repair.findAll({
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString()
            });
            
            // Group by day
            const dailyStats = {};
            for (let i = 1; i <= endDate.getDate(); i++) {
                dailyStats[i] = { count: 0, revenue: 0 };
            }
            
            repairs.forEach(repair => {
                const day = new Date(repair.created_at).getDate();
                dailyStats[day].count++;
                if (repair.final_cost) {
                    dailyStats[day].revenue += repair.final_cost;
                }
            });
            
            const report = {
                year,
                month,
                summary: {
                    total_repairs: repairs.length,
                    total_revenue: repairs.reduce((sum, r) => sum + (r.final_cost || 0), 0),
                    average_daily_repairs: repairs.length / endDate.getDate(),
                    completion_rate: (repairs.filter(r => r.status === 'completed').length / repairs.length * 100).toFixed(2)
                },
                daily_breakdown: dailyStats,
                top_issues: this.getTopIssues(repairs),
                popular_devices: this.getPopularDevices(repairs)
            };
            
            return report;
        } catch (error) {
            logger.error('Error generating monthly report:', error);
            throw error;
        }
    }
    
    calculateAverageRepairTime(repairs) {
        const completedRepairs = repairs.filter(r => r.completed_at && r.created_at);
        if (completedRepairs.length === 0) return 0;
        
        const totalTime = completedRepairs.reduce((sum, repair) => {
            const created = new Date(repair.created_at);
            const completed = new Date(repair.completed_at);
            const hours = (completed - created) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        
        return (totalTime / completedRepairs.length).toFixed(2);
    }
    
    getTopIssues(repairs) {
        const issueCount = {};
        repairs.forEach(repair => {
            const issue = repair.issue_description.substring(0, 50);
            issueCount[issue] = (issueCount[issue] || 0) + 1;
        });
        
        return Object.entries(issueCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([issue, count]) => ({ issue, count }));
    }
    
    getPopularDevices(repairs) {
        const deviceCount = {};
        repairs.forEach(repair => {
            const device = `${repair.device_brand} ${repair.device_model}`;
            deviceCount[device] = (deviceCount[device] || 0) + 1;
        });
        
        return Object.entries(deviceCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([device, count]) => ({ device, count }));
    }
    
    async exportToCSV(repairs) {
        const headers = ['ID', 'Customer Name', 'Phone', 'Device', 'Issue', 'Status', 'Cost', 'Created At'];
        const rows = repairs.map(r => [
            r.id,
            r.customer_name || 'N/A',
            r.customer_phone || 'N/A',
            `${r.device_brand} ${r.device_model}`,
            r.issue_description,
            r.status,
            r.final_cost || r.estimated_cost || 0,
            new Date(r.created_at).toLocaleDateString()
        ]);
        
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
        
        return csvContent;
    }
}

module.exports = new ReportService();