class CustomerController {
    static async render(container) {
        try {
            const customers = await customerService.getAllCustomers();
            const html = CustomerView.render(customers);
            container.innerHTML = html;
            this.setupEventListeners();
        } catch (error) {
            console.error('Error rendering customers:', error);
            container.innerHTML = '<div class="error-state">Failed to load customers. Please try again.</div>';
        }
    }
    
    static setupEventListeners() {
        // Add customer button
        const addBtn = document.getElementById('addCustomerBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showCreateModal());
        }
        
        // Search input
        const searchInput = document.getElementById('customerSearch');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.search(e.target.value);
                }, 500);
            });
        }
        
        // View customer buttons
        document.querySelectorAll('.view-customer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                this.viewCustomerDetails(id);
            });
        });
        
        // Edit buttons
        document.querySelectorAll('.edit-customer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                this.showEditModal(id);
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.delete-customer').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(btn.dataset.id);
                if (confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
                    await customerService.deleteCustomer(id);
                    await this.refresh();
                }
            });
        });
        
        // Export button
        const exportBtn = document.getElementById('exportCustomersBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCustomers());
        }
    }
    
    static async showCreateModal() {
        const modal = Modal.create({
            title: 'Add New Customer',
            size: 'large',
            content: () => CustomerView.renderCustomerModal(),
            onConfirm: async (formData) => {
                const customerData = {
                    name: formData.get('name'),
                    phone: formData.get('phone'),
                    email: formData.get('email'),
                    address: formData.get('address')
                };
                
                // Validate
                const validation = FormValidator.validateCustomer(customerData);
                if (!validation.isValid) {
                    FormValidator.showErrors(validation.errors);
                    throw new Error('Validation failed');
                }
                
                await customerService.createCustomer(customerData);
                await this.refresh();
            }
        });
        modal.show();
    }
    
    static async showEditModal(id) {
        try {
            const customer = await customerService.getCustomerById(id);
            const modal = Modal.create({
                title: `Edit Customer: ${customer.name}`,
                size: 'large',
                content: () => CustomerView.renderCustomerModal(customer),
                onConfirm: async (formData) => {
                    const customerData = {
                        name: formData.get('name'),
                        phone: formData.get('phone'),
                        email: formData.get('email'),
                        address: formData.get('address')
                    };
                    
                    await customerService.updateCustomer(id, customerData);
                    await this.refresh();
                }
            });
            modal.show();
        } catch (error) {
            console.error('Error loading customer for edit:', error);
            Notifications.error('Failed to load customer details');
        }
    }
    
    static async viewCustomerDetails(id) {
        try {
            const customer = await customerService.getCustomerById(id);
            const modal = Modal.create({
                title: `Customer Details - ${customer.name}`,
                size: 'large',
                content: () => CustomerView.renderCustomerModal(customer),
                onConfirm: null
            });
            modal.show();
        } catch (error) {
            console.error('Error viewing customer:', error);
            Notifications.error('Failed to load customer details');
        }
    }
    
    static async viewRepair(repairId) {
        try {
            const repair = await repairService.getRepairById(repairId);
            // Show repair details modal
            const modal = Modal.create({
                title: `Repair Details #${repair.id}`,
                size: 'large',
                content: () => RepairView.renderDetailsModal(repair)
            });
            modal.show();
        } catch (error) {
            console.error('Error viewing repair:', error);
            Notifications.error('Failed to load repair details');
        }
    }
    
    static async search(term) {
        try {
            const customers = await customerService.getAllCustomers(term);
            const container = document.getElementById('customersList');
            if (container) {
                container.innerHTML = CustomerView.renderGrid(customers);
                this.setupEventListeners();
            }
        } catch (error) {
            console.error('Error searching customers:', error);
        }
    }
    
    static async exportCustomers() {
        try {
            const customers = await customerService.getAllCustomers();
            const csvData = this.convertToCSV(customers);
            const blob = new Blob([csvData], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `customers_export_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
            Notifications.success('Customers exported successfully');
        } catch (error) {
            console.error('Error exporting customers:', error);
            Notifications.error('Failed to export customers');
        }
    }
    
    static convertToCSV(customers) {
        const headers = ['ID', 'Name', 'Phone', 'Email', 'Address', 'Total Repairs', 'Total Spent', 'Member Since'];
        const rows = customers.map(c => [
            c.id,
            c.name,
            c.phone,
            c.email || '',
            c.address || '',
            c.repair_count || 0,
            c.repairs?.reduce((sum, r) => sum + (r.final_cost || 0), 0) || 0,
            Formatters.formatDate(c.created_at)
        ]);
        
        return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    }
    
    static async refresh() {
        const container = document.getElementById('pageContent');
        if (container) {
            await this.render(container);
        }
    }
}