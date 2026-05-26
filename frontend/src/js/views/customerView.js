class CustomerView {
    static render(customers) {
        return `
            <div class="page-header">
                <h1>Customer Management</h1>
                <button id="addCustomerBtn" class="btn btn-primary">
                    <i class="fas fa-user-plus"></i> Add Customer
                </button>
            </div>
            
            <div class="search-section">
                <input type="text" id="customerSearch" class="form-control" placeholder="Search by name, phone, or email...">
            </div>
            
            <div id="customersList">
                ${this.renderGrid(customers)}
            </div>
        `;
    }
    
    static renderGrid(customers) {
        if (!customers || customers.length === 0) {
            return '<div class="empty-state"><i class="fas fa-users"></i><p>No customers found</p></div>';
        }
        
        return `
            <div class="customers-grid">
                ${customers.map(customer => this.renderCard(customer)).join('')}
            </div>
        `;
    }
    
    static renderCard(customer) {
        return `
            <div class="customer-card">
                <div class="customer-header">
                    <div class="customer-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="customer-info">
                        <h3>${customer.name}</h3>
                        <p>${customer.phone}</p>
                        <p class="email">${customer.email || 'No email'}</p>
                    </div>
                </div>
                <div class="customer-body">
                    <div class="info-row">
                        <span class="label">Repairs:</span>
                        <span class="value">${customer.repair_count || 0}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Member Since:</span>
                        <span class="value">${Formatters.formatDate(customer.created_at)}</span>
                    </div>
                    ${customer.address ? `
                        <div class="info-row">
                            <span class="label">Address:</span>
                            <span class="value">${customer.address}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="customer-actions">
                    <button class="btn-sm btn-primary edit-customer" data-id="${customer.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-sm btn-danger delete-customer" data-id="${customer.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button class="btn-sm btn-info view-customer" data-id="${customer.id}">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        `;
    }
    
    static renderForm(customer = null) {
        const data = customer || {};
        return `
            <form id="customerForm">
                <div class="form-group">
                    <label class="required">Full Name</label>
                    <input type="text" name="name" class="form-control" value="${data.name || ''}" required>
                </div>
                
                <div class="form-group">
                    <label class="required">Phone Number</label>
                    <input type="tel" name="phone" class="form-control" value="${data.phone || ''}" required>
                </div>
                
                <div class="form-group">
                    <label>Email Address</label>
                    <input type="email" name="email" class="form-control" value="${data.email || ''}">
                </div>
                
                <div class="form-group">
                    <label>Address</label>
                    <textarea name="address" class="form-control" rows="3">${data.address || ''}</textarea>
                </div>
                
                ${customer && customer.repairs ? `
                    <div class="form-section">
                        <h3>Repair History</h3>
                        <div class="repair-history">
                            ${customer.repairs.map(repair => `
                                <div class="history-item">
                                    <span class="device">${repair.device_brand} ${repair.device_model}</span>
                                    <span class="status ${repair.status}">${repair.status}</span>
                                    <span class="date">${Formatters.formatDate(repair.created_at)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </form>
        `;
    }
}