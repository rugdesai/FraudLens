// routes/alerts.js
const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

router.get('/', async (req, res) => {
  const { status, severity } = req.query;
  let where = []; let params = [];
  if (status)   { params.push(status);   where.push(`fa.status = $${params.length}`); }
  if (severity) { params.push(severity); where.push(`fa.severity = $${params.length}`); }
  const wc = where.length ? 'WHERE '+where.join(' AND ') : '';
  try {
    const r = await pool.query(
      `SELECT fa.*, c.name AS customer_name FROM fraud_alerts fa
       JOIN customers c ON fa.customer_id = c.id ${wc}
       ORDER BY fa.risk_score DESC`, params
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({ error: e.message }); }
});

router.patch('/:id/resolve', async (req, res) => {
  try {
    const r = await pool.query(
      `UPDATE fraud_alerts SET status='RESOLVED', resolved_at=NOW()
       WHERE id=$1 RETURNING *`, [req.params.id]
    );
    if(!r.rows.length) return res.status(404).json({ error:'Not found' });
    res.json(r.rows[0]);
  } catch(e){ res.status(500).json({ error: e.message }); }
});

module.exports = router;
