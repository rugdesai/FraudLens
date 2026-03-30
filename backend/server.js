const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const transactionRoutes = require('./routes/transactions');
const alertRoutes       = require('./routes/alerts');
const customerRoutes    = require('./routes/customers');
const authRoutes        = require('./routes/auth');
const { authenticateToken } = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Public
app.use('/api/auth', authRoutes);

// Protected
app.use('/api/transactions', authenticateToken, transactionRoutes);
app.use('/api/alerts',       authenticateToken, alertRoutes);
app.use('/api/customers',    authenticateToken, customerRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FraudLens API' }));

app.listen(PORT, () => console.log(`FraudLens API running on http://localhost:${PORT}`));
