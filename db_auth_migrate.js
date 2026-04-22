const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'expense_tracker'
});

db.connect(err => {
    if (err) {
        console.error('Connection error:', err.message);
        process.exit(1);
    }
    
    console.log("Connected. Applying Auth Schema updates...");
    
    const queries = [
        // 1. Create users table
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // 2. Add user_id to expenses
        `ALTER TABLE expenses ADD COLUMN user_id INT`,
        
        // 3. Add user_id to settings
        `ALTER TABLE settings ADD COLUMN user_id INT`,
        
        // 4. Update settings table to remove primary key on fixed 'id' if necessary 
        // Actually, we'll just use user_id as the unique identifier for settings.
        `ALTER TABLE settings DROP PRIMARY KEY, ADD PRIMARY KEY (user_id)`,
        
        // 5. Clean up the old id column from settings if it's no longer needed
        `ALTER TABLE settings DROP COLUMN id`
    ];

    let queryIndex = 0;

    function runNextQuery() {
        if (queryIndex >= queries.length) {
            console.log('Database auth migration complete!');
            db.end();
            return;
        }

        const q = queries[queryIndex];
        db.query(q, (err) => {
            if (err) {
                // Ignore errors like "column already exists"
                if (err.code === 'ER_DUP_FIELDNAME' || err.code === 'ER_CANT_DROP_FIELD_OR_KEY' || err.code === 'ER_MULTIPLE_PRI_KEY') {
                    console.log(`Skipping: ${q.substring(0, 50)}... (Already applied)`);
                } else {
                    console.error(`Error in query "${q}":`, err.message);
                }
            } else {
                console.log(`Executed: ${q.substring(0, 50)}...`);
            }
            queryIndex++;
            runNextQuery();
        });
    }

    runNextQuery();
});
