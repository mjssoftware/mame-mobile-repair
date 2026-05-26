class RepairController {
    static async render(container) {
        try {
            const repairs = await repairService.getAllRepairs();
            const html = RepairView.render(repairs);
            container.innerHTML = html;
            
            // Setup event listeners after rendering
            this.setupEventListeners();
        } catch (error) {
            console.error('Error rendering repairs:', error);
            container.innerHTML = '<div class="error">Failed to load repairs</div>';
        }
    }

    static setupEventListeners() {
        // Add repair button
        const addBtn = document.getElementById('addRepairBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showCreateModal());
        }

        // Edit buttons
        document.querySelectorAll('.edit-repair').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                this.showEditModal(id);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-repair').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(btn.dataset.id);
                if (confirm('Are you sure you want to delete this repair?')) {
                    await repairService.deleteRepair(id);
                    await this.refresh();
                }
            });
        });

        // Status change
        document.querySelectorAll('.status-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                const id = parseInt(select.dataset.id);
                const newStatus = e.target.value;
                await repairService.updateRepairStatus(id, newStatus);
                await this.refresh();
            });
        });
    }

    static async showCreateModal() {
        const modal = Modal.create({
            title: 'New Repair Request',
            size: 'large',
            content: RepairView.renderForm(),
            onConfirm: async (formData) => {
                const repairData = {
                    device_brand: formData.get('device_brand'),
                    device_model: formData.get('device_model'),
                    imei_number: formData.get('imei_number'),
                    issue_description: formData.get('issue_description'),
                    accessories: formData.get('accessories'),
                    password: formData.get('password'),
                    estimated_cost: parseFloat(formData.get('estimated_cost')),
                    priority: formData.get('priority'),
                    technician_notes: formData.get('technician_notes'),
                    customer: {
                        name: formData.get('customer_name'),
                        phone: formData.get('customer_phone'),
                        email: formData.get('customer_email'),
                        address: formData.get('customer_address')
                    }
                };
                
                await repairService.createRepair(repairData);
                await this.refresh();
            }
        });
        
        modal.show();
    }

    static async showEditModal(id) {
        const repair = await repairService.getRepairById(id);
        
        const modal = Modal.create({
            title: `Edit Repair #${repair.id}`,
            size: 'large',
            content: RepairView.renderForm(repair),
            onConfirm: async (formData) => {
                const repairData = {
                    device_brand: formData.get('device_brand'),
                    device_model: formData.get('device_model'),
                    imei_number: formData.get('imei_number'),
                    issue_description: formData.get('issue_description'),
                    accessories: formData.get('accessories'),
                    password: formData.get('password'),
                    estimated_cost: parseFloat(formData.get('estimated_cost')),
                    final_cost: parseFloat(formData.get('final_cost')),
                    priority: formData.get('priority'),
                    status: formData.get('status'),
                    technician_notes: formData.get('technician_notes')
                };
                
                await repairService.updateRepair(id, repairData);
                await this.refresh();
            }
        });
        
        modal.show();
    }

    static async search(term) {
        try {
            const repairs = await repairService.getAllRepairs({ search: term });
            const container = document.getElementById('repairsList');
            if (container) {
                container.innerHTML = RepairView.renderTable(repairs);
                this.setupEventListeners();
            }
        } catch (error) {
            console.error('Error searching repairs:', error);
        }
    }

    static async refresh() {
        const container = document.getElementById('pageContent');
        if (container) {
            await this.render(container);
        }
    }
}