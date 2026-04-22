const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request Logger for Debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// Serve static frontend files so the Web Speech API works!
// Browsers block the microphone on `file:///` URLs. You MUST run the site via `http://localhost:3000`
app.use(express.static(__dirname, { index: 'login.html' }));

// Import Backend MVC Routes
const expenseRoutes = require('./routes/expenseRoutes');
const settingRoutes = require('./routes/settingRoutes');
const authRoutes = require('./routes/authRoutes');

// API Endpoints
app.use('/api/expenses', expenseRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/auth', authRoutes);

// Start Professional Backend Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Smart Expense Tracker Server running on http://localhost:${PORT}`);
    console.log(`📂 Serving dashboard from: ${__dirname}`);
});
