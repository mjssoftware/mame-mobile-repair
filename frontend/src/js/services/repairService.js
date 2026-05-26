class RepairService {
    constructor() {
        this.api = API;
    }

    async getAllRepairs(filters = {}) {
        try {
            const repairs = await this.api.get(API_CONFIG.ENDPOINTS.REPAIRS, filters);
            return repairs.map(repair => new Repair(repair));
        } catch (error) {
            console.error('Error fetching repairs:', error);
            throw error;
        }
    }

    async getRepairById(id) {
        try {
            const repair = await this.api.get(API_CONFIG.ENDPOINTS.REPAIR_BY_ID(id));
            return new Repair(repair);
        } catch (error) {
            console.error(`Error fetching repair ${id}:`, error);
            throw error;
        }
    }

    async createRepair(repairData) {
        try {
            const repair = await this.api.post(API_CONFIG.ENDPOINTS.REPAIRS, repairData);
            Notifications.show('Repair created successfully!', 'success');
            return new Repair(repair);
        } catch (error) {
            console.error('Error creating repair:', error);
            Notifications.show(error.message || 'Failed to create repair', 'error');
            throw error;
        }
    }

    async updateRepair(id, repairData) {
        try {
            const repair = await this.api.put(API_CONFIG.ENDPOINTS.REPAIR_BY_ID(id), repairData);
            Notifications.show('Repair updated successfully!', 'success');
            return new Repair(repair);
        } catch (error) {
            console.error(`Error updating repair ${id}:`, error);
            Notifications.show(error.message || 'Failed to update repair', 'error');
            throw error;
        }
    }

    async deleteRepair(id) {
        try {
            await this.api.delete(API_CONFIG.ENDPOINTS.REPAIR_BY_ID(id));
            Notifications.show('Repair deleted successfully!', 'success');
            return true;
        } catch (error) {
            console.error(`Error deleting repair ${id}:`, error);
            Notifications.show(error.message || 'Failed to delete repair', 'error');
            throw error;
        }
    }

    async getDashboardStats() {
        try {
            const stats = await this.api.get(API_CONFIG.ENDPOINTS.DASHBOARD_STATS);
            return stats;
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    }

    async updateRepairStatus(id, status) {
        try {
            const repair = await this.updateRepair(id, { status });
            Notifications.show(`Status updated to ${status}`, 'success');
            return repair;
        } catch (error) {
            throw error;
        }
    }
}

const repairService = new RepairService();