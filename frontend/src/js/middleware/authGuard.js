class AuthGuard {
    static isAuthenticated() {
        const token = localStorage.getItem('auth_token');
        const user = localStorage.getItem('user');
        return !!(token && user);
    }
    
    static getUser() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    }
    
    static getToken() {
        return localStorage.getItem('auth_token');
    }
    
    static setAuth(token, user) {
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    static logout() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    }
    
    static requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/login.html';
            return false;
        }
        return true;
    }
    
    static requireRole(roles) {
        if (!this.requireAuth()) return false;
        
        const user = this.getUser();
        if (!roles.includes(user.role)) {
            Notifications.error('You do not have permission to access this page');
            return false;
        }
        return true;
    }
}