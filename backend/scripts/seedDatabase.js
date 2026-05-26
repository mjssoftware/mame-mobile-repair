const { db, initDatabase } = require('../src/config/database');
const logger = require('../src/config/logger');
const bcrypt = require('bcryptjs');

const seedData = async () => {
    try {
        await initDatabase();
        logger.info('Starting database seeding...');
        
        // Seed sample customers
        const customers = [
            { name: 'John Doe', email: 'john@example.com', phone: '+1234567890', address: '123 Main St' },
            { name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891', address: '456 Oak Ave' },
            { name: 'Bob Wilson', email: 'bob@example.com', phone: '+1234567892', address: '789 Pine Rd' }
        ];
        
        for (const customer of customers) {
            await db.runAsync(`
                INSERT OR IGNORE INTO customers (name, email, phone, address)
                VALUES (?, ?, ?, ?)
            `, [customer.name, customer.email, customer.phone, customer.address]);
        }
        
        // Get customer IDs
        const customerRows = await db.allAsync('SELECT id FROM customers LIMIT 3');
        
        // Seed sample repairs
        const repairs = [
            {
                customer_id: customerRows[0]?.id,
                device_model: 'iPhone 13',
                device_brand: 'Apple',
                imei_number: '123456789012345',
                issue_description: 'Broken screen',
                estimated_cost: 199.99,
                priority: 'high'
            },
            {
                customer_id: customerRows[1]?.id,
                device_model: 'Galaxy S21',
                device_brand: 'Samsung',
                issue_description: 'Battery not charging',
                estimated_cost: 89.99,
                priority: 'normal'
            },
            {
                customer_id: customerRows[2]?.id,
                device_model: 'Pixel 6',
                device_brand: 'Google',
                issue_description: 'Camera not working',
                estimated_cost: 149.99,
                priority: 'normal'
            }
        ];
        
        for (const repair of repairs) {
            await db.runAsync(`
                INSERT INTO repairs (
                    customer_id, device_model, device_brand, imei_number,
                    issue_description, estimated_cost, priority, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
            `, [
                repair.customer_id, repair.device_model, repair.device_brand,
                repair.imei_number, repair.issue_description,
                repair.estimated_cost, repair.priority
            ]);
        }
        
        logger.info('Database seeded successfully!');
        
    } catch (error) {
        logger.error('Error seeding database:', error);
    }
};

// Run seeder
seedData();