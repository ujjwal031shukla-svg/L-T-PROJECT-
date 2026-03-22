const db = require('../config/db');

exports.getExpenses = (req, res) => {
    db.query('SELECT * FROM expenses ORDER BY expense_date DESC', (err, results) => {
        if (err) {
            console.error('Database query failed:', err.message);
            return res.status(500).json({ error: 'Database query failed' });
        }
        
        // Ensure JavaScript reads dates cleanly without timezone shift issues
        const expenses = results.map(row => {
            const dateObj = new Date(row.expense_date);
            const year = dateObj.getFullYear();
            const month = String(dateObj.getMonth() + 1).padStart(2, '0');
            const day = String(dateObj.getDate()).padStart(2, '0');
            return {
                id: row.id,
                amount: row.amount,
                category: row.category,
                date: `${year}-${month}-${day}`
            };
        });
        res.json(expenses);
    });
};

exports.addExpense = (req, res) => {
    const { amount, category, date } = req.body;
    
    // Strict Validation Rule
    if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Amount must be greater than zero.' });
    }
    if (!category || category.trim() === '') {
        return res.status(400).json({ error: 'Category is required.' });
    }
    
    // Auto-fill date if missing
    let finalDate = date;
    if (!finalDate) {
        const d = new Date();
        finalDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    const query = 'INSERT INTO expenses (amount, category, expense_date) VALUES (?, ?, ?)';
    db.query(query, [amount, category, finalDate], (err, result) => {
        if (err) return res.status(500).json({ error: 'Insertion failed' });
        res.status(201).json({ id: result.insertId, amount, category, date: finalDate });
    });
};

exports.deleteExpense = (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM expenses WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: 'Deletion failed' });
        res.json({ message: 'Deleted successfully' });
    });
};
