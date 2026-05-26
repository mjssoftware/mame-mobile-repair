class CustomerService {
    constructor() {
        this.api = API;
    }

    async getAllCustomers(search = '') {
        try {
            const params = search ? { search } : {};
            const customers = await this.api.get(API_CONFIG.ENDPOINTS.CUSTOMERS, params);
            return customers.map(customer => new Customer(customer));
        } catch (error) {
            console.error('Error fetching customers:', error);
            throw error;
        }
    }

    async getCustomerById(id) {
        try {
            const customer = await this.api.get(API_CONFIG.ENDPOINTS.CUSTOMER_BY_ID(id));
            return new Customer(customer);
        } catch (error) {
            console.error(`Error fetching customer ${id}:`, error);
            throw error;
        }
    }

    async createCustomer(customerData) {
        try {
            const customer = await this.api.post(API_CONFIG.ENDPOINTS.CUSTOMERS, customerData);
            Notifications.show('Customer created successfully!', 'success');
            return new Customer(customer);
        } catch (error) {
            console.error('Error creating customer:', error);
            Notifications.show(error.message || 'Failed to create customer', 'error');
            throw error;
        }
    }

    async updateCustomer(id, customerData) {
        try {
            const customer = await this.api.put(API_CONFIG.ENDPOINTS.CUSTOMER_BY_ID(id), customerData);
            Notifications.show('Customer updated successfully!', 'success');
            return new Customer(customer);
        } catch (error) {
            console.error(`Error updating customer ${id}:`, error);
            Notifications.show(error.message || 'Failed to update customer', 'error');
            throw error;
        }
    }

    async deleteCustomer(id) {
        try {
            await this.api.delete(API_CONFIG.ENDPOINTS.CUSTOMER_BY_ID(id));
            Notifications.show('Customer deleted successfully!', 'success');
            return true;
        } catch (error) {
            console.error(`Error deleting customer ${id}:`, error);
            Notifications.show(error.message || 'Failed to delete customer', 'error');
            throw error;
        }
    }
}

const customerService = new CustomerService();