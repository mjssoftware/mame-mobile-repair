const { db, initDatabase } = require('../src/config/database');
const logger = require('../src/config/logger');
const fs = require('fs');
const path = require('path');

const runMigrations = async () => {
    try {
        await initDatabase();
        
        // Create migrations table if not exists
        await db.runAsync(`
            CREATE TABLE IF NOT EXISTS migrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Get applied migrations
        const applied = await db.allAsync('SELECT name FROM migrations');
        const appliedNames = applied.map(m => m.name);
        
        // Read migration files
        const migrationsDir = path.join(__dirname, '../../database/migrations');
        if (fs.existsSync(migrationsDir)) {
            const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
            
            for (const file of files) {
                if (!appliedNames.includes(file)) {
                    logger.info(`Applying migration: ${file}`);
                    
                    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
                    await db.exec(sql);
                    
                    await db.runAsync('INSERT INTO migrations (name) VALUES (?)', [file]);
                    logger.info(`Migration ${file} applied successfully`);
                }
            }
        }
        
        logger.info('All migrations completed');
    } catch (error) {
        logger.error('Error running migrations:', error);
    }
};

runMigrations();