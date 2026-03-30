// ============================================================
// FraudLens — Rule Engine (mirrors DB trigger logic in JS)
// ============================================================

export function formatAmount(n) {
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(1) + 'Cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000)     return '₹' + (n / 1000).toFixed(0) + 'K';
  return '₹' + n;
}

export function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) +
    ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function getRiskColor(score) {
  if (score >= 80) return '#C0392B';
  if (score >= 55) return '#E67E22';
  return '#27AE60';
}

export function getSeverityBadge(severity) {
  const map = { HIGH: 'badge-red', MEDIUM: 'badge-orange', LOW: 'badge-green' };
  return map[severity] || 'badge-blue';
}

export function runRuleEngine(tx, cust) {
  const results = [];
  let   score   = 0;

  // Rule 1: High Amount
  if (tx.amount > 100000) {
    const pts = 40;
    results.push({ rule: 'High Amount Threshold', triggered: true, points: pts, detail: `₹${tx.amount.toLocaleString()} > ₹1,00,000` });
    score += pts;
  } else {
    results.push({ rule: 'High Amount Threshold', triggered: false, points: 0, detail: 'Amount within normal range' });
  }

  // Rule 2: Geographic Mismatch
  if (tx.location !== cust.city && tx.amount > 10000) {
    const pts = 25;
    results.push({ rule: 'Geographic Mismatch', triggered: true, points: pts, detail: `${tx.location} ≠ home city (${cust.city})` });
    score += pts;
  } else {
    results.push({ rule: 'Geographic Mismatch', triggered: false, points: 0, detail: 'Location matches customer profile' });
  }

  // Rule 3: Spending Spike
  if (tx.amount > cust.avg_spend * 3) {
    const pts = 20;
    results.push({ rule: 'Spending Spike', triggered: true, points: pts, detail: `₹${tx.amount.toLocaleString()} > 3× avg (₹${cust.avg_spend.toLocaleString()})` });
    score += pts;
  } else {
    results.push({ rule: 'Spending Spike', triggered: false, points: 0, detail: 'Within 3× average spend' });
  }

  // Rule 4: Risky Merchant
  if (['crypto', 'gambling', 'dark_market'].includes(tx.merchant_cat) && tx.amount > 5000) {
    const pts = 20;
    results.push({ rule: 'Risky Merchant Category', triggered: true, points: pts, detail: `Category: ${tx.merchant_cat}` });
    score += pts;
  } else {
    results.push({ rule: 'Risky Merchant Category', triggered: false, points: 0, detail: 'Merchant category is low-risk' });
  }

  // Rule 5: Night-Time
  const hour = new Date(tx.tx_time || Date.now()).getHours();
  if (hour >= 1 && hour <= 4 && tx.amount > 30000) {
    const pts = 15;
    results.push({ rule: 'Night-Time High Value', triggered: true, points: pts, detail: `Transaction at ${hour}:00 AM` });
    score += pts;
  } else {
    results.push({ rule: 'Night-Time High Value', triggered: false, points: 0, detail: 'Transaction at normal hours' });
  }

  return {
    ruleResults:    results,
    finalScore:     Math.min(score, 100),
    flagged:        score >= 40,
    triggeredRules: results.filter(r => r.triggered).map(r => r.rule),
    severity:       score >= 80 ? 'HIGH' : score >= 55 ? 'MEDIUM' : score >= 40 ? 'LOW' : 'NONE',
  };
}
