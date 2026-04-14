const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// GET all transactions (paginated)
router.get('/', async (req, res) => {
  const { page = 1, limit = 50, type, flagged } = req.query;
  const offset = (page - 1) * limit;

  let where = [];
  let params = [];

  if (type)    { params.push(type);    where.push(`t.type = $${params.length}`); }
  if (flagged) { params.push(flagged === 'true'); where.push(`t.flagged = $${params.length}`); }

  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

  try {
    const result = await pool.query(
      `SELECT t.*, c.name AS customer_name, c.home_city
       FROM transactions t
       JOIN customers c ON t.customer_id = c.id
       ${whereClause}
       ORDER BY t.tx_time DESC
       LIMIT $${params.length+1} OFFSET $${params.length+2}`,
      [...params, limit, offset]
    );
    res.json({ data: result.rows, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — add a new transaction (triggers auto-run in DB)
router.post('/', async (req, res) => {
  const { account_id, customer_id, amount, type, location, merchant_cat, notes } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO transactions (id, account_id, customer_id, amount, type, location, merchant_cat, notes)
       VALUES ('TX' || nextval('tx_seq'), $1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [account_id, customer_id, amount, type, location, merchant_cat || 'retail', notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single transaction
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, c.name AS customer_name FROM transactions t
       JOIN customers c ON t.customer_id = c.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
