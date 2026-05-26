const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const logger = require('./logger');

// Ensure database directory exists
const dbDir = path.resolve(__dirname, '../../../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'repairs.db');
const db = new sqlite3.Database(dbPath);

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Initialize database tables
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Customers table
      db.run(`
        CREATE TABLE IF NOT EXISTS customers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE,
          phone TEXT NOT NULL,
          address TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) logger.error('Error creating customers table:', err);
      });

      // Repairs table
      db.run(`
        CREATE TABLE IF NOT EXISTS repairs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_id INTEGER,
          device_model TEXT NOT NULL,
          device_brand TEXT NOT NULL,
          imei_number TEXT,
          issue_description TEXT NOT NULL,
          accessories TEXT,
          password TEXT,
          estimated_cost DECIMAL(10, 2),
          final_cost DECIMAL(10, 2),
          status TEXT DEFAULT 'pending',
          priority TEXT DEFAULT 'normal',
          technician_notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          completed_at DATETIME,
          FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
        )
      `, (err) => {
        if (err) logger.error('Error creating repairs table:', err);
      });

      // Add indexes for performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_repairs_status ON repairs(status)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_repairs_customer ON repairs(customer_id)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_repairs_created ON repairs(created_at)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)`);

      // Insert default statuses if needed
      db.run(`
        CREATE TABLE IF NOT EXISTS repair_status_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          repair_id INTEGER,
          old_status TEXT,
          new_status TEXT,
          changed_by TEXT,
          changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          notes TEXT,
          FOREIGN KEY (repair_id) REFERENCES repairs(id) ON DELETE CASCADE
        )
      `);

      logger.info('Database initialized successfully');
      resolve();
    });
  });
};

// Promisify database operations
db.getAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
};

db.allAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

db.runAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

module.exports = { db, initDatabase };