class DashboardView {
    static render(stats) {
        return `
            <div class="dashboard">
                <div class="welcome-section">
                    <h1>Welcome Back! 👋</h1>
                    <p>Here's what's happening with your repair business today.</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                        <div class="stat-info">
                            <h3>Total Repairs</h3>
                            <p class="stat-number">${stats.total_repairs || 0}</p>
                            <span class="stat-trend">All time</span>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-info">
                            <h3>Today's Repairs</h3>
                            <p class="stat-number">${stats.today_repairs || 0}</p>
                            <span class="stat-trend">New today</span>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stat-info">
                            <h3>Total Revenue</h3>
                            <p class="stat-number">${Formatters.formatCurrency(stats.total_revenue || 0)}</p>
                            <span class="stat-trend">Lifetime revenue</span>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="stat-info">
                            <h3>Completion Rate</h3>
                            <p class="stat-number">${this.calculateCompletionRate(stats)}%</p>
                            <span class="stat-trend">+5% from last month</span>
                        </div>
                    </div>
                </div>
                
                <div class="charts-section">
                    <div class="chart-card">
                        <h3><i class="fas fa-chart-pie"></i> Repairs by Status</h3>
                        <div class="status-distribution">
                            ${this.renderStatusChart(stats.by_status || [])}
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3><i class="fas fa-clock"></i> Recent Activity</h3>
                        <div class="recent-activity">
                            ${this.renderRecentActivity(stats.recent_repairs || [])}
                        </div>
                    </div>
                </div>
                
                <div class="quick-actions">
                    <h3><i class="fas fa-bolt"></i> Quick Actions</h3>
                    <div class="action-buttons-grid">
                        <button class="quick-action-btn" onclick="window.dispatchEvent(new CustomEvent('newRepair'))">
                            <i class="fas fa-plus-circle"></i>
                            <span>New Repair</span>
                        </button>
                        <button class="quick-action-btn" onclick="window.dispatchEvent(new CustomEvent('newCustomer'))">
                            <i class="fas fa-user-plus"></i>
                            <span>Add Customer</span>
                        </button>
                        <button class="quick-action-btn" onclick="window.dispatchEvent(new CustomEvent('generateReport'))">
                            <i class="fas fa-file-alt"></i>
                            <span>Generate Report</span>
                        </button>
                        <button class="quick-action-btn" onclick="window.dispatchEvent(new CustomEvent('exportData'))">
                            <i class="fas fa-download"></i>
                            <span>Export Data</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    static calculateCompletionRate(stats) {
        if (!stats.total_repairs || stats.total_repairs === 0) return 0;
        const completed = stats.by_status?.find(s => s.status === 'completed')?.count || 0;
        return Math.round((completed / stats.total_repairs) * 100);
    }
    
    static renderStatusChart(statuses) {
        if (!statuses || statuses.length === 0) {
            return '<p class="no-data">No data available</p>';
        }
        
        const total = statuses.reduce((sum, s) => sum + s.count, 0);
        
        return `
            <div class="pie-chart-container">
                <div class="pie-chart">
                    ${statuses.map((status, index) => `
                        <div class="pie-segment" style="
                            --percentage: ${(status.count / total) * 100}%;
                            --color: ${this.getStatusColor(status.status)};
                        "></div>
                    `).join('')}
                </div>
                <div class="chart-legend">
                    ${statuses.map(status => `
                        <div class="legend-item">
                            <span class="legend-color" style="background: ${this.getStatusColor(status.status)}"></span>
                            <span class="legend-label">${status.status}: ${status.count} (${Math.round((status.count / total) * 100)}%)</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    static getStatusColor(status) {
        const colors = {
            'pending': '#f59e0b',
            'in-progress': '#3b82f6',
            'completed': '#10b981',
            'cancelled': '#ef4444',
            'ready-for-pickup': '#8b5cf6'
        };
        return colors[status] || '#64748b';
    }
    
    static renderRecentActivity(repairs) {
        if (!repairs || repairs.length === 0) {
            return '<p class="no-data">No recent activity</p>';
        }
        
        return `
            <div class="timeline">
                ${repairs.map(repair => `
                    <div class="timeline-item">
                        <div class="timeline-icon ${repair.status}">
                            <i class="fas ${this.getActivityIcon(repair.status)}"></i>
                        </div>
                        <div class="timeline-content">
                            <div class="timeline-header">
                                <strong>${repair.device_brand} ${repair.device_model}</strong>
                                <span class="timeline-date">${Formatters.formatDate(repair.created_at, 'full')}</span>
                            </div>
                            <p class="timeline-description">${repair.issue_description.substring(0, 100)}${repair.issue_description.length > 100 ? '...' : ''}</p>
                            <div class="timeline-footer">
                                <span class="status-badge ${repair.status}">${repair.status}</span>
                                <span class="customer-name"><i class="fas fa-user"></i> ${repair.customer_name || 'Unknown'}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    static getActivityIcon(status) {
        const icons = {
            'pending': 'fa-clock',
            'in-progress': 'fa-spinner fa-pulse',
            'completed': 'fa-check-circle',
            'cancelled': 'fa-times-circle',
            'ready-for-pickup': 'fa-box-open'
        };
        return icons[status] || 'fa-info-circle';
    }
}

// Add custom event listeners
window.addEventListener('newRepair', () => {
    if (window.app && window.app.loadPage) {
        window.app.loadPage('repairs');
        setTimeout(() => {
            if (typeof RepairController !== 'undefined') {
                RepairController.showCreateModal();
            }
        }, 100);
    }
});

window.addEventListener('newCustomer', () => {
    if (window.app && window.app.loadPage) {
        window.app.loadPage('customers');
        setTimeout(() => {
            if (typeof CustomerController !== 'undefined') {
                CustomerController.showCreateModal();
            }
        }, 100);
    }
});