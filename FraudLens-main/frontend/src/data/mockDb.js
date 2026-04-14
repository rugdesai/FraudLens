// ============================================================
// FraudLens — In-Memory Database
// Mirrors the PostgreSQL schema for frontend demo & dev mode
// ============================================================

export const customers = [
  { id: 'C001', name: 'Priya Sharma',    account: 'ACC4821', city: 'Mumbai',    avg_spend: 12000, color: '#D4520A' },
  { id: 'C002', name: 'Arjun Mehta',     account: 'ACC3374', city: 'Delhi',     avg_spend: 22000, color: '#2C6E49' },
  { id: 'C003', name: 'Sneha Nair',      account: 'ACC7891', city: 'Bangalore', avg_spend: 8500,  color: '#1A4A8A' },
  { id: 'C004', name: 'Rohit Verma',     account: 'ACC2210', city: 'Chennai',   avg_spend: 45000, color: '#7B2D8B' },
  { id: 'C005', name: 'Ananya Das',      account: 'ACC6643', city: 'Kolkata',   avg_spend: 6500,  color: '#B55E00' },
  { id: 'C006', name: 'Vikram Patel',    account: 'ACC8820', city: 'Ahmedabad', avg_spend: 31000, color: '#C0392B' },
  { id: 'C007', name: 'Kavitha Reddy',   account: 'ACC1195', city: 'Hyderabad', avg_spend: 18000, color: '#0F6E56' },
  { id: 'C008', name: 'Siddharth Jain',  account: 'ACC5503', city: 'Jaipur',    avg_spend: 9200,  color: '#1A4A8A' },
];

export const rules = [
  { id: 'R01', name: 'High Amount Threshold',   enabled: true,  triggered: 38, desc: 'Flag single transaction > ₹1,00,000',
    sql: `SELECT tx_id, amount\nFROM transactions\nWHERE amount > 100000\nAND flagged = FALSE;` },
  { id: 'R02', name: 'Frequency Burst',         enabled: true,  triggered: 22, desc: 'Flag if > 5 transactions in 1 hour from same account',
    sql: `SELECT account_id,\n  COUNT(*) OVER (\n    PARTITION BY account_id\n    ORDER BY tx_time\n    RANGE INTERVAL '1 hour'\n  ) AS freq\nFROM transactions\nHAVING freq > 5;` },
  { id: 'R03', name: 'Spending Spike',          enabled: true,  triggered: 17, desc: 'Flag transaction > 3× customer 30-day average',
    sql: `SELECT tx_id, amount, avg_amt\nFROM (\n  SELECT *,\n  AVG(amount) OVER (\n    PARTITION BY customer_id\n    ORDER BY tx_time\n    ROWS 30 PRECEDING\n  ) AS avg_amt\n  FROM transactions\n) t\nWHERE amount > avg_amt * 3;` },
  { id: 'R04', name: 'Geographic Mismatch',     enabled: true,  triggered: 29, desc: 'Flag transaction from unusual city vs customer home',
    sql: `SELECT t.tx_id, t.location, c.home_city\nFROM transactions t\nJOIN customers c\n  ON t.customer_id = c.id\nWHERE t.location <> c.home_city\n  AND t.amount > 10000;` },
  { id: 'R05', name: 'Night-Time High Value',   enabled: false, triggered: 11, desc: 'Flag high-value transactions between 1AM–4AM',
    sql: `SELECT tx_id, tx_time, amount\nFROM transactions\nWHERE EXTRACT(HOUR FROM tx_time)\n  BETWEEN 1 AND 4\nAND amount > 50000;` },
  { id: 'R06', name: 'Risky Merchant Category', enabled: true,  triggered: 14, desc: 'Flag transactions at crypto/gambling merchants',
    sql: `SELECT tx_id, merchant_cat, amount\nFROM transactions\nWHERE merchant_cat IN\n  ('crypto','gambling','dark_market')\nAND amount > 5000;` },
];

// Helpers
const cities     = ['Mumbai','Delhi','Bangalore','Chennai','Kolkata','Hyderabad','Jaipur','Ahmedabad','Pune','Surat'];
const txTypes    = ['transfer','purchase','withdrawal','deposit'];
const merchants  = ['retail','online','atm','crypto','gambling','luxury'];
let nextTxId     = 1000;
let nextAlertId  = 100;

function randInt(a, b)  { return Math.floor(Math.random() * (b - a + 1)) + a; }
function randOf(arr)    { return arr[Math.floor(Math.random() * arr.length)]; }
function hoursAgo(h)    { const d = new Date(); d.setHours(d.getHours() - h); return d; }

export function calcRisk(tx, cust) {
  let score = 0;
  if (tx.amount > 100000)              score += 40;
  else if (tx.amount > 50000)          score += 25;
  else if (tx.amount > 20000)          score += 10;
  if (tx.location !== cust.city)       score += 25;
  if (tx.amount > cust.avg_spend * 3)  score += 20;
  if (['crypto','gambling'].includes(tx.merchant_cat)) score += 20;
  const h = tx.tx_time instanceof Date ? tx.tx_time.getHours() : 12;
  if (h >= 1 && h <= 4 && tx.amount > 30000) score += 15;
  return Math.min(score, 100);
}

export function getTriggeredRules(tx, cust) {
  const triggered = [];
  if (tx.amount > 100000)                                      triggered.push('High Amount Threshold');
  if (tx.location !== cust.city)                               triggered.push('Geographic Mismatch');
  if (tx.amount > cust.avg_spend * 3)                          triggered.push('Spending Spike');
  if (['crypto','gambling'].includes(tx.merchant_cat))         triggered.push('Risky Merchant Category');
  return triggered;
}

function generateTransactions() {
  const txns   = [];
  const alerts = [];

  for (let i = 0; i < 80; i++) {
    const cust = randOf(customers);
    const amt  = randInt(500, 250000);
    const city = Math.random() < 0.2 ? randOf(cities) : cust.city;
    const tx   = {
      id:           'TX' + (nextTxId++),
      customer_id:  cust.id,
      customer_name: cust.name,
      account_id:   cust.account,
      amount:       amt,
      type:         randOf(txTypes),
      location:     city,
      merchant_cat: randOf(merchants),
      tx_time:      hoursAgo(randInt(1, 336)),
      flagged:      false,
      risk_score:   0,
    };
    tx.risk_score = calcRisk(tx, cust);
    tx.flagged    = tx.risk_score >= 40;
    txns.push(tx);

    if (tx.flagged) {
      alerts.push({
        id:            'FA' + (nextAlertId++),
        tx_id:         tx.id,
        customer_id:   cust.id,
        customer_name: cust.name,
        rule:          getTriggeredRules(tx, cust)[0] || 'High Amount',
        risk_score:    tx.risk_score,
        amount:        tx.amount,
        status:        Math.random() < 0.4 ? 'RESOLVED' : 'OPEN',
        severity:      tx.risk_score >= 80 ? 'HIGH' : tx.risk_score >= 55 ? 'MEDIUM' : 'LOW',
        tx_time:       tx.tx_time,
      });
    }
  }

  txns.sort((a, b)   => b.tx_time - a.tx_time);
  alerts.sort((a, b) => b.risk_score - a.risk_score);
  return { txns, alerts };
}

const { txns, alerts } = generateTransactions();

// Exported mutable state (used by React via context)
export const db = {
  customers:    [...customers],
  transactions: txns,
  fraud_alerts: alerts,
  rules:        [...rules],
  nextTxId,
  nextAlertId,
};
