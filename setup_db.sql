CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY,
    budget_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    savings_goal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    profile_mode VARCHAR(50) NOT NULL DEFAULT 'Working'
);

CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(255) NOT NULL,
    expense_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default budget if it doesn't exist
INSERT IGNORE INTO settings (id, budget_amount, savings_goal, profile_mode) VALUES (1, 0.00, 0.00, 'Working');

-- If you are updating an existing database that already had settings without the new columns, run these:
-- ALTER TABLE settings ADD COLUMN savings_goal DECIMAL(10, 2) NOT NULL DEFAULT 0.00;
-- ALTER TABLE settings ADD COLUMN profile_mode VARCHAR(50) NOT NULL DEFAULT 'Working';
