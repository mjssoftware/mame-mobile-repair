class Validator {
    static validateRepair(data) {
        const errors = {};
        
        if (!data.device_brand || data.device_brand.trim() === '') {
            errors.device_brand = 'Device brand is required';
        }
        
        if (!data.device_model || data.device_model.trim() === '') {
            errors.device_model = 'Device model is required';
        }
        
        if (!data.issue_description || data.issue_description.trim() === '') {
            errors.issue_description = 'Issue description is required';
        }
        
        if (data.imei_number && !/^\d{15}$/.test(data.imei_number)) {
            errors.imei_number = 'IMEI must be 15 digits';
        }
        
        if (data.estimated_cost && (isNaN(data.estimated_cost) || data.estimated_cost < 0)) {
            errors.estimated_cost = 'Invalid cost amount';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
    
    static validateCustomer(data) {
        const errors = {};
        
        if (!data.name || data.name.trim() === '') {
            errors.name = 'Customer name is required';
        }
        
        if (!data.phone || data.phone.trim() === '') {
            errors.phone = 'Phone number is required';
        }
        
        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.email = 'Invalid email format';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
    
    static showErrors(errors) {
        Object.keys(errors).forEach(field => {
            const input = document.querySelector(`[name="${field}"]`);
            if (input) {
                input.classList.add('error');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'error-message';
                errorDiv.textContent = errors[field];
                
                const parent = input.parentElement;
                const existingError = parent.querySelector('.error-message');
                if (existingError) existingError.remove();
                parent.appendChild(errorDiv);
                
                input.addEventListener('input', () => {
                    input.classList.remove('error');
                    const err = parent.querySelector('.error-message');
                    if (err) err.remove();
                }, { once: true });
            }
        });
    }
    
    static clearErrors() {
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.remove());
    }
}

const FormValidator = Validator;