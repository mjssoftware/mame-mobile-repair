const API_CONFIG = {
    BASE_URL: 'http://localhost:5000/api/v1',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
    
    ENDPOINTS: {
        // Repair endpoints
        REPAIRS: '/repairs',
        REPAIR_BY_ID: (id) => `/repairs/${id}`,
        DASHBOARD_STATS: '/repairs/dashboard/stats',
        
        // Customer endpoints
        CUSTOMERS: '/customers',
        CUSTOMER_BY_ID: (id) => `/customers/${id}`,
        
        // Report endpoints
        REPORTS_DAILY: '/reports/daily',
        REPORTS_MONTHLY: (year, month) => `/reports/monthly/${year}/${month}`,
        REPORTS_EXPORT: '/reports/export/csv'
    },
    
    STATUS_CODES: {
        OK: 200,
        CREATED: 201,
        ACCEPTED: 202,
        NO_CONTENT: 204,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        CONFLICT: 409,
        UNPROCESSABLE_ENTITY: 422,
        TOO_MANY_REQUESTS: 429,
        INTERNAL_SERVER_ERROR: 500
    },
    
    HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
};

// Environment specific config
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    API_CONFIG.BASE_URL = 'http://localhost:5000/api/v1';
} else if (window.location.hostname.includes('staging')) {
    API_CONFIG.BASE_URL = 'https://staging-api.repairpro.com/api/v1';
} else if (window.location.hostname.includes('production')) {
    API_CONFIG.BASE_URL = 'https://api.repairpro.com/api/v1';
}