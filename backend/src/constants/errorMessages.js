const ERROR_MESSAGES = {
    // Database errors
    DATABASE_CONNECTION_ERROR: 'Unable to connect to database',
    DATABASE_QUERY_ERROR: 'Database query failed',
    
    // Repair errors
    REPAIR_NOT_FOUND: 'Repair record not found',
    REPAIR_CREATE_FAILED: 'Failed to create repair record',
    REPAIR_UPDATE_FAILED: 'Failed to update repair record',
    REPAIR_DELETE_FAILED: 'Failed to delete repair record',
    INVALID_STATUS_TRANSITION: 'Invalid status transition',
    
    // Customer errors
    CUSTOMER_NOT_FOUND: 'Customer not found',
    CUSTOMER_ALREADY_EXISTS: 'Customer with this phone/email already exists',
    CUSTOMER_CREATE_FAILED: 'Failed to create customer',
    CUSTOMER_UPDATE_FAILED: 'Failed to update customer',
    CUSTOMER_DELETE_FAILED: 'Failed to delete customer',
    CUSTOMER_HAS_REPAIRS: 'Cannot delete customer with existing repairs',
    
    // Validation errors
    VALIDATION_ERROR: 'Validation failed',
    INVALID_ID: 'Invalid ID format',
    MISSING_REQUIRED_FIELDS: 'Missing required fields',
    
    // Authentication errors
    UNAUTHORIZED: 'Unauthorized access',
    INVALID_TOKEN: 'Invalid or expired token',
    
    // General errors
    INTERNAL_SERVER_ERROR: 'Internal server error',
    ROUTE_NOT_FOUND: 'Route not found'
};

module.exports = ERROR_MESSAGES;