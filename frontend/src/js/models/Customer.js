class Customer {
    constructor(data = {}) {
        this.id = data.id || null;
        this.name = data.name || '';
        this.phone = data.phone || '';
        this.email = data.email || '';
        this.address = data.address || '';
        this.repair_count = data.repair_count || 0;
        this.repairs = data.repairs || [];
        this.created_at = data.created_at || new Date().toISOString();
        this.updated_at = data.updated_at || new Date().toISOString();
    }
    
    get displayPhone() {
        return Formatters.formatPhoneNumber(this.phone);
    }
    
    get memberSince() {
        return Formatters.formatDate(this.created_at);
    }
    
    get totalSpent() {
        if (!this.repairs || this.repairs.length === 0) return 0;
        return this.repairs.reduce((sum, repair) => sum + (repair.final_cost || 0), 0);
    }
    
    get lastRepairDate() {
        if (!this.repairs || this.repairs.length === 0) return null;
        const sorted = [...this.repairs].sort((a, b) => 
            new Date(b.created_at) - new Date(a.created_at)
        );
        return sorted[0].created_at;
    }
    
    get initials() {
        return this.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }
    
    addRepair(repair) {
        this.repairs.push(repair);
        this.repair_count = this.repairs.length;
    }
    
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            phone: this.phone,
            email: this.email,
            address: this.address,
            repair_count: this.repair_count,
            created_at: this.created_at,
            updated_at: this.updated_at
        };
    }
}