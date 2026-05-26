class RepairView {
    static render(repairs) {
        return `
            <div class="page-header">
                <h1>Repair Management</h1>
                <button id="addRepairBtn" class="btn btn-primary">
                    <i class="fas fa-plus"></i> New Repair
                </button>
            </div>
            
            <div class="filters-section">
                <select id="statusFilter" class="form-control">
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="ready-for-pickup">Ready for Pickup</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                
                <select id="priorityFilter" class="form-control">
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
            </div>
            
            <div id="repairsList">
                ${this.renderTable(repairs)}
            </div>
        `;
    }
    
    static renderTable(repairs) {
        if (!repairs || repairs.length === 0) {
            return '<div class="empty-state"><i class="fas fa-tools"></i><p>No repairs found</p></div>';
        }
        
        return `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Customer</th>
                            <th>Device</th>
                            <th>Issue</th>
                            <th>Status</th>
                            <th>Priority</th>
                            <th>Cost</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${repairs.map(repair => this.renderRow(repair)).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    static renderRow(repair) {
        return `
            <tr>
                <td>#${repair.id}</td>
                <td>
                    <strong>${repair.customer_name || 'N/A'}</strong><br>
                    <small>${repair.customer_phone || ''}</small>
                </td>
                <td>${repair.fullDeviceName}</td>
                <td>${repair.issue_description.substring(0, 50)}${repair.issue_description.length > 50 ? '...' : ''}</td>
                <td>
                    <select class="status-select" data-id="${repair.id}" style="background: ${this.getStatusColor(repair.status)}">
                        ${this.getStatusOptions(repair.status)}
                    </select>
                </td>
                <td><span class="priority-badge ${repair.priority}">${repair.priority}</span></td>
                <td>${repair.displayCost}</td>
                <td>${repair.displayDate}</td>
                <td class="action-buttons">
                    <button class="btn-icon edit edit-repair" data-id="${repair.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete delete-repair" data-id="${repair.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon view view-repair" data-id="${repair.id}" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }
    
    static renderForm(repair = null) {
        const data = repair || {};
        return `
            <form id="repairForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="required">Device Brand</label>
                        <input type="text" name="device_brand" class="form-control" value="${data.device_brand || ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="required">Device Model</label>
                        <input type="text" name="device_model" class="form-control" value="${data.device_model || ''}" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label>IMEI Number</label>
                    <input type="text" name="imei_number" class="form-control" value="${data.imei_number || ''}" pattern="[0-9]{15}" title="15-digit IMEI number">
                </div>
                
                <div class="form-group">
                    <label class="required">Issue Description</label>
                    <textarea name="issue_description" class="form-control" required>${data.issue_description || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label>Accessories (with device)</label>
                    <input type="text" name="accessories" class="form-control" value="${data.accessories || ''}" placeholder="e.g., Charger, Case, Box">
                </div>
                
                <div class="form-group">
                    <label>Device Password/PIN</label>
                    <input type="text" name="password" class="form-control" value="${data.password || ''}" placeholder="If applicable">
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Estimated Cost ($)</label>
                        <input type="number" name="estimated_cost" class="form-control" value="${data.estimated_cost || ''}" step="0.01">
                    </div>
                    <div class="form-group">
                        <label>Priority</label>
                        <select name="priority" class="form-control">
                            <option value="low" ${data.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="normal" ${data.priority === 'normal' || !data.priority ? 'selected' : ''}>Normal</option>
                            <option value="high" ${data.priority === 'high' ? 'selected' : ''}>High</option>
                            <option value="urgent" ${data.priority === 'urgent' ? 'selected' : ''}>Urgent</option>
                        </select>
                    </div>
                </div>
                
                ${repair ? `
                    <div class="form-row">
                        <div class="form-group">
                            <label>Final Cost ($)</label>
                            <input type="number" name="final_cost" class="form-control" value="${data.final_cost || ''}" step="0.01">
                        </div>
                        <div class="form-group">
                            <label>Status</label>
                            <select name="status" class="form-control">
                                <option value="pending" ${data.status === 'pending' ? 'selected' : ''}>Pending</option>
                                <option value="in-progress" ${data.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                                <option value="waiting-parts" ${data.status === 'waiting-parts' ? 'selected' : ''}>Waiting for Parts</option>
                                <option value="ready-for-pickup" ${data.status === 'ready-for-pickup' ? 'selected' : ''}>Ready for Pickup</option>
                                <option value="completed" ${data.status === 'completed' ? 'selected' : ''}>Completed</option>
                                <option value="cancelled" ${data.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                            </select>
                        </div>
                    </div>
                ` : ''}
                
                <div class="form-group">
                    <label>Technician Notes</label>
                    <textarea name="technician_notes" class="form-control" rows="3">${data.technician_notes || ''}</textarea>
                </div>
                
                ${!repair ? `
                    <div class="form-section">
                        <h3>Customer Information</h3>
                        <div class="form-row">
                            <div class="form-group">
                                <label class="required">Customer Name</label>
                                <input type="text" name="customer_name" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label class="required">Phone Number</label>
                                <input type="tel" name="customer_phone" class="form-control" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="customer_email" class="form-control">
                            </div>
                            <div class="form-group">
                                <label>Address</label>
                                <input type="text" name="customer_address" class="form-control">
                            </div>
                        </div>
                    </div>
                ` : ''}
            </form>
        `;
    }
    
    static getStatusColor(status) {
        const colors = {
            'pending': '#fef3c7',
            'in-progress': '#dbeafe',
            'completed': '#d1fae5',
            'cancelled': '#fee2e2',
            'ready-for-pickup': '#fed7aa'
        };
        return colors[status] || '#f1f5f9';
    }
    
    static getStatusOptions(selected) {
        const options = [
            { value: 'pending', label: 'Pending' },
            { value: 'in-progress', label: 'In Progress' },
            { value: 'waiting-parts', label: 'Waiting for Parts' },
            { value: 'ready-for-pickup', label: 'Ready for Pickup' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' }
        ];
        
        return options.map(opt => 
            `<option value="${opt.value}" ${selected === opt.value ? 'selected' : ''}>${opt.label}</option>`
        ).join('');
    }
}