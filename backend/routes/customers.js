const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

router.get('/', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT c.*, a.id AS account_id, a.balance, a.account_type,
              COUNT(fa.id) AS alert_count
       FROM customers c
       LEFT JOIN accounts a ON a.customer_id = c.id
       LEFT JOIN fraud_alerts fa ON fa.customer_id = c.id
       GROUP BY c.id, a.id, a.balance, a.account_type
       ORDER BY alert_count DESC`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const cust = await pool.query('SELECT * FROM customers WHERE id=$1', [req.params.id]);
    if(!cust.rows.length) return res.status(404).json({ error:'Not found' });
    const txns = await pool.query(
      'SELECT * FROM transactions WHERE customer_id=$1 ORDER BY tx_time DESC LIMIT 20',
      [req.params.id]
    );
    const alerts = await pool.query(
      'SELECT * FROM fraud_alerts WHERE customer_id=$1 ORDER BY risk_score DESC',
      [req.params.id]
    );
    res.json({ customer: cust.rows[0], transactions: txns.rows, alerts: alerts.rows });
  } catch(e){ res.status(500).json({ error: e.message }); }
});

module.exports = router;
