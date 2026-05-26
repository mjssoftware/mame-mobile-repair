class Repair {
    constructor(data = {}) {
        this.id = data.id || null;
        this.customer_id = data.customer_id || null;
        this.customer_name = data.customer_name || '';
        this.customer_phone = data.customer_phone || '';
        this.customer_email = data.customer_email || '';
        this.device_model = data.device_model || '';
        this.device_brand = data.device_brand || '';
        this.imei_number = data.imei_number || '';
        this.issue_description = data.issue_description || '';
        this.accessories = data.accessories || '';
        this.password = data.password || '';
        this.estimated_cost = data.estimated_cost || 0;
        this.final_cost = data.final_cost || 0;
        this.status = data.status || REPAIR_STATUS.PENDING;
        this.priority = data.priority || REPAIR_PRIORITY.NORMAL;
        this.technician_notes = data.technician_notes || '';
        this.created_at = data.created_at || new Date().toISOString();
        this.updated_at = data.updated_at || new Date().toISOString();
        this.completed_at = data.completed_at || null;
        this.status_history = data.status_history || [];
    }

    get fullDeviceName() {
        return `${this.device_brand} ${this.device_model}`.trim();
    }

    get displayCost() {
        return Formatters.formatCurrency(this.final_cost || this.estimated_cost);
    }

    get displayDate() {
        return Formatters.formatDate(this.created_at);
    }

    get statusBadge() {
        const badges = {
            [REPAIR_STATUS.PENDING]: 'badge-warning',
            [REPAIR_STATUS.IN_PROGRESS]: 'badge-info',
            [REPAIR_STATUS.COMPLETED]: 'badge-success',
            [REPAIR_STATUS.CANCELLED]: 'badge-danger',
            [REPAIR_STATUS.READY_FOR_PICKUP]: 'badge-primary'
        };
        return badges[this.status] || 'badge-secondary';
    }

    get priorityBadge() {
        const badges = {
            [REPAIR_PRIORITY.LOW]: 'badge-low',
            [REPAIR_PRIORITY.NORMAL]: 'badge-normal',
            [REPAIR_PRIORITY.HIGH]: 'badge-high',
            [REPAIR_PRIORITY.URGENT]: 'badge-urgent'
        };
        return badges[this.priority] || 'badge-normal';
    }

    canTransitionTo(newStatus) {
        const allowedTransitions = STATUS_TRANSITIONS[this.status] || [];
        return allowedTransitions.includes(newStatus);
    }

    toJSON() {
        return {
            id: this.id,
            customer_id: this.customer_id,
            device_model: this.device_model,
            device_brand: this.device_brand,
            imei_number: this.imei_number,
            issue_description: this.issue_description,
            accessories: this.accessories,
            password: this.password,
            estimated_cost: this.estimated_cost,
            final_cost: this.final_cost,
            status: this.status,
            priority: this.priority,
            technician_notes: this.technician_notes
        };
    }
}