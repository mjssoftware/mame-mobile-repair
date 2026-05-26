// Main Application Class
class RepairProApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.api = API;
        this.init();
    }

    async init() {
        try {
            await this.loadInitialData();
            this.setupEventListeners();
            await this.loadPage('dashboard');
            this.hideLoader();
        } catch (error) {
            console.error('Failed to initialize app:', error);
            Notifications.show('Failed to load application', 'error');
        }
    }

    async loadInitialData() {
        // Load any initial data needed
        console.log('Loading initial data...');
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) {
                    this.loadPage(page);
                    this.updateActiveNav(item);
                }
            });
        });

        // Global search
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    const searchTerm = e.target.value;
                    this.handleGlobalSearch(searchTerm);
                }, 500);
            });
        }
    }

    async loadPage(page) {
        this.currentPage = page;
        const contentDiv = document.getElementById('pageContent');
        
        if (!contentDiv) return;

        // Show loading state
        contentDiv.innerHTML = '<div class="loader-spinner"></div>';

        try {
            switch(page) {
                case 'dashboard':
                    await DashboardController.render(contentDiv);
                    break;
                case 'repairs':
                    await RepairController.render(contentDiv);
                    break;
                case 'customers':
                    await CustomerController.render(contentDiv);
                    break;
                default:
                    contentDiv.innerHTML = '<h1>Page Coming Soon</h1>';
            }
        } catch (error) {
            console.error('Error loading page:', error);
            contentDiv.innerHTML = `
                <div class="error-container">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Failed to load page</h3>
                    <p>Please try again later</p>
                    <button onclick="location.reload()">Refresh Page</button>
                </div>
            `;
        }
    }

    updateActiveNav(activeItem) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
    }

    handleGlobalSearch(searchTerm) {
        if (!searchTerm || searchTerm.length < 2) return;
        
        if (this.currentPage === 'repairs') {
            RepairController.search(searchTerm);
        } else if (this.currentPage === 'customers') {
            CustomerController.search(searchTerm);
        }
    }

    hideLoader() {
        const loader = document.querySelector('.initial-loader');
        if (loader) {
            loader.style.display = 'none';
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new RepairProApp();
});