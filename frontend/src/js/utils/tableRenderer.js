class TableRenderer {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            pageSize: 10,
            ...options
        };
        this.currentPage = 1;
        this.data = [];
        this.filteredData = [];
    }
    
    render(data, columns, actions = null) {
        this.data = data;
        this.filteredData = [...data];
        this.columns = columns;
        this.actions = actions;
        this.currentPage = 1;
        this.renderTable();
    }
    
    renderTable() {
        if (!this.container) return;
        
        const start = (this.currentPage - 1) * this.options.pageSize;
        const end = start + this.options.pageSize;
        const pageData = this.filteredData.slice(start, end);
        
        let html = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            ${this.columns.map(col => `
                                <th data-sort="${col.key}" style="cursor: pointer">
                                    ${col.label}
                                    <i class="fas fa-sort"></i>
                                </th>
                            `).join('')}
                            ${this.actions ? '<th>Actions</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
                        ${pageData.map(row => this.renderRow(row)).join('')}
                    </tbody>
                </table>
            </div>
            ${this.renderPagination()}
        `;
        
        this.container.innerHTML = html;
        this.attachSortListeners();
        this.attachActionListeners();
    }
    
    renderRow(row) {
        return `
            <tr>
                ${this.columns.map(col => `
                    <td>${this.formatValue(row[col.key], col.format)}</td>
                `).join('')}
                ${this.actions ? `
                    <td class="action-buttons">
                        ${this.actions.map(action => `
                            <button class="btn-icon ${action.class}" data-id="${row.id}" data-action="${action.name}">
                                <i class="fas ${action.icon}"></i>
                            </button>
                        `).join('')}
                    </td>
                ` : ''}
            </tr>
        `;
    }
    
    renderPagination() {
        const totalPages = Math.ceil(this.filteredData.length / this.options.pageSize);
        if (totalPages <= 1) return '';
        
        return `
            <div class="pagination">
                <button ${this.currentPage === 1 ? 'disabled' : ''} data-page="prev">
                    <i class="fas fa-chevron-left"></i> Previous
                </button>
                <span class="page-info">
                    Page ${this.currentPage} of ${totalPages}
                </span>
                <button ${this.currentPage === totalPages ? 'disabled' : ''} data-page="next">
                    Next <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }
    
    formatValue(value, format) {
        if (!value && value !== 0) return 'N/A';
        
        switch(format) {
            case 'currency':
                return Formatters.formatCurrency(value);
            case 'date':
                return Formatters.formatDate(value);
            case 'phone':
                return Formatters.formatPhoneNumber(value);
            default:
                return value;
        }
    }
    
    attachSortListeners() {
        document.querySelectorAll('.data-table th').forEach(th => {
            th.addEventListener('click', () => {
                const sortKey = th.dataset.sort;
                if (sortKey) {
                    this.sortData(sortKey);
                }
            });
        });
    }
    
    sortData(key) {
        this.filteredData.sort((a, b) => {
            let valA = a[key];
            let valB = b[key];
            
            if (typeof valA === 'string') valA = valA.toLowerCase();
            if (typeof valB === 'string') valB = valB.toLowerCase();
            
            if (valA < valB) return -1;
            if (valA > valB) return 1;
            return 0;
        });
        
        this.renderTable();
    }
    
    attachActionListeners() {
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                const id = parseInt(btn.dataset.id);
                
                if (this.options.onAction) {
                    this.options.onAction(action, id);
                }
            });
        });
        
        // Pagination
        document.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = btn.dataset.page;
                if (page === 'prev' && this.currentPage > 1) {
                    this.currentPage--;
                } else if (page === 'next') {
                    this.currentPage++;
                }
                this.renderTable();
            });
        });
    }
    
    filter(predicate) {
        this.filteredData = this.data.filter(predicate);
        this.currentPage = 1;
        this.renderTable();
    }
    
    search(term, fields) {
        if (!term) {
            this.filteredData = [...this.data];
        } else {
            const lowerTerm = term.toLowerCase();
            this.filteredData = this.data.filter(row => {
                return fields.some(field => {
                    const value = row[field];
                    return value && value.toString().toLowerCase().includes(lowerTerm);
                });
            });
        }
        this.currentPage = 1;
        this.renderTable();
    }
}