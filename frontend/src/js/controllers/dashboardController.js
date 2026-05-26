class DashboardController {
    static async render(container) {
        try {
            const stats = await API.getDashboardStats();
            
            const html = `
                <div class="dashboard">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-mobile-alt"></i>
                            </div>
                            <div class="stat-info">
                                <h3>Total Repairs</h3>
                                <p class="stat-number">${stats.total_repairs}</p>
                                <span class="stat-trend">+12% from last month</span>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-clock"></i>
                            </div>
                            <div class="stat-info">
                                <h3>Today's Repairs</h3>
                                <p class="stat-number">${stats.today_repairs}</p>
                                <span class="stat-trend">${stats.today_repairs} new today</span>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="stat-info">
                                <h3>Total Revenue</h3>
                                <p class="stat-number">$${Formatters.formatCurrency(stats.total_revenue)}</p>
                                <span class="stat-trend">Avg: $${Formatters.formatCurrency(stats.average_revenue)}</span>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-chart-line"></i>
                            </div>
                            <div class="stat-info">
                                <h3>Completion Rate</h3>
                                <p class="stat-number">${Math.round((stats.by_status?.find(s => s.status === 'completed')?.count || 0) / stats.total_repairs * 100)}%</p>
                                <span class="stat-trend">On track</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="charts-section">
                        <div class="chart-card">
                            <h3>Repairs by Status</h3>
                            <div class="status-bars">
                                ${stats.by_status?.map(status => `
                                    <div class="status-bar-item">
                                        <span class="status-label ${status.status}">${status.status}</span>
                                        <div class="bar-container">
                                            <div class="bar" style="width: ${(status.count / stats.total_repairs * 100)}%"></div>
                                            <span class="bar-count">${status.count}</span>
                                        </div>
                                    </div>
                                `).join('') || '<p>No data available</p>'}
                            </div>
                        </div>
                        
                        <div class="chart-card">
                            <h3>Recent Repairs</h3>
                            <div class="recent-repairs-list">
                                ${stats.recent_repairs?.map(repair => `
                                    <div class="recent-repair-item">
                                        <div class="repair-info">
                                            <strong>${repair.device_brand} ${repair.device_model}</strong>
                                            <span class="customer-name">${repair.customer_name || 'Unknown'}</span>
                                        </div>
                                        <span class="status-badge ${repair.status}">${repair.status}</span>
                                    </div>
                                `).join('') || '<p>No recent repairs</p>'}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            container.innerHTML = html;
        } catch (error) {
            console.error('Error loading dashboard:', error);
            container.innerHTML = '<div class="error">Failed to load dashboard data</div>';
        }
    }
}