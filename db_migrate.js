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
    
    console.log("Connected. Applying schema updates...");
    
    // Using standard syntax without IF NOT EXISTS for broad MySQL compatibility
    db.query('ALTER TABLE settings ADD COLUMN savings_goal DECIMAL(10, 2) NOT NULL DEFAULT 0.00', (err) => {
        if (err && err.code !== 'ER_DUP_FIELDNAME') {
            console.error('Add goal error:', err.message);
        } else if (!err) {
            console.log('Added savings_goal column');
        }
        
        db.query("ALTER TABLE settings ADD COLUMN profile_mode VARCHAR(50) NOT NULL DEFAULT 'Working'", (err) => {
            if (err && err.code !== 'ER_DUP_FIELDNAME') {
                console.error('Add mode error:', err.message);
            } else if (!err) {
                console.log('Added profile_mode column');
            }
            
            console.log('Database sync complete!');
            db.end();
        });
    });
});
