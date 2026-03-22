const db = require('../config/db');

exports.getSettings = (req, res) => {
    db.query('SELECT budget_amount, savings_goal, profile_mode FROM settings WHERE id = 1', (err, results) => {
        if (err) return res.status(500).json({ error: 'Database settings query failed' });
        
        if (results.length === 0) {
            return res.json({ budget: 0, goal: 0, mode: 'Working' }); 
        }
        res.json({ 
            budget: results[0].budget_amount,
            goal: results[0].savings_goal,
            mode: results[0].profile_mode
        });
    });
};

exports.updateSettings = (req, res) => {
    const { budget, goal, mode } = req.body;
    
    // Controller Validation
    const safeBudget = Math.max(0, budget || 0);
    const safeGoal = Math.max(0, goal || 0);
    const safeMode = mode === 'Student' ? 'Student' : 'Working';

    db.query(
        'UPDATE settings SET budget_amount = ?, savings_goal = ?, profile_mode = ? WHERE id = 1', 
        [safeBudget, safeGoal, safeMode], 
        (err) => {
            if (err) return res.status(500).json({ error: 'Settings update failed' });
            res.json({ message: 'Settings successfully updated' });
        }
    );
};
