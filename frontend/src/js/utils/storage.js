class StorageManager {
    constructor(prefix = 'repairpro_') {
        this.prefix = prefix;
    }
    
    getKey(key) {
        return `${this.prefix}${key}`;
    }
    
    set(key, value, session = false) {
        const storage = session ? sessionStorage : localStorage;
        const serialized = JSON.stringify(value);
        storage.setItem(this.getKey(key), serialized);
    }
    
    get(key, defaultValue = null, session = false) {
        const storage = session ? sessionStorage : localStorage;
        const item = storage.getItem(this.getKey(key));
        
        if (!item) return defaultValue;
        
        try {
            return JSON.parse(item);
        } catch (e) {
            return defaultValue;
        }
    }
    
    remove(key, session = false) {
        const storage = session ? sessionStorage : localStorage;
        storage.removeItem(this.getKey(key));
    }
    
    clear(session = false) {
        const storage = session ? sessionStorage : localStorage;
        const keys = Object.keys(storage);
        
        keys.forEach(key => {
            if (key.startsWith(this.prefix)) {
                storage.removeItem(key);
            }
        });
    }
    
    has(key, session = false) {
        const storage = session ? sessionStorage : localStorage;
        return storage.getItem(this.getKey(key)) !== null;
    }
    
    // Specific methods for common data
    setUser(user) {
        this.set('user', user);
    }
    
    getUser() {
        return this.get('user');
    }
    
    setToken(token) {
        this.set('token', token);
    }
    
    getToken() {
        return this.get('token');
    }
    
    setTheme(theme) {
        this.set('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
    }
    
    getTheme() {
        return this.get('theme', 'light');
    }
    
    setFilters(page, filters) {
        this.set(`${page}_filters`, filters);
    }
    
    getFilters(page) {
        return this.get(`${page}_filters`, {});
    }
    
    clearFilters(page) {
        this.remove(`${page}_filters`);
    }
}

const Storage = new StorageManager();