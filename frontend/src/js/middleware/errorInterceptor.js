class ErrorInterceptor {
    static init() {
        // Global error handler for uncaught errors
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.handleError(event.error);
        });
        
        // Handle promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.handleError(event.reason);
        });
    }
    
    static handleError(error) {
        if (error.message) {
            // Network errors
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                Notifications.error('Network error. Please check your connection.', 5000);
            }
            // API errors
            else if (error.message.includes('401')) {
                Notifications.error('Session expired. Please login again.');
                setTimeout(() => {
                    window.location.href = '/login.html';
                }, 2000);
            }
            else if (error.message.includes('403')) {
                Notifications.error('You do not have permission to perform this action');
            }
            else if (error.message.includes('404')) {
                Notifications.error('Resource not found');
            }
            else {
                Notifications.error(error.message || 'An unexpected error occurred');
            }
        }
        
        // Log error to console for debugging
        console.error('Error intercepted:', error);
    }
    
    static async handleAPIError(response) {
        if (response.status === HTTP_STATUS.UNAUTHORIZED) {
            AuthGuard.logout();
            throw new Error('401 - Unauthorized');
        }
        
        if (response.status === HTTP_STATUS.FORBIDDEN) {
            throw new Error('403 - Forbidden');
        }
        
        if (response.status === HTTP_STATUS.NOT_FOUND) {
            throw new Error('404 - Not Found');
        }
        
        if (response.status >= 500) {
            throw new Error('500 - Server Error');
        }
        
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
    }
}

// Initialize error interceptor
ErrorInterceptor.init();