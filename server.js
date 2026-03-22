const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files so the Web Speech API works!
// Browsers block the microphone on `file:///` URLs. You MUST run the site via `http://localhost:3000`
app.use(express.static(__dirname));

// Import Backend MVC Routes
const expenseRoutes = require('./routes/expenseRoutes');
const settingRoutes = require('./routes/settingRoutes');

// API Endpoints
app.use('/api/expenses', expenseRoutes);
app.use('/api/settings', settingRoutes);

// Start Professional Backend Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Professional MVC API running on port ${PORT}`));
