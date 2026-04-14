-- ============================================================
-- FraudLens — Detection Rule Queries
-- These are the core analytical queries used by the system
-- ============================================================

-- ============================================================
-- QUERY 1: Frequency Burst Detection (Window Function)
-- ============================================================
SELECT
    t.id          AS tx_id,
    t.customer_id,
    c.name        AS customer_name,
    t.amount,
    t.tx_time,
    COUNT(*) OVER (
        PARTITION BY t.account_id
        ORDER BY t.tx_time
        RANGE INTERVAL '1 hour' PRECEDING
    ) AS txn_count_last_1hr
FROM transactions t
JOIN customers c ON t.customer_id = c.id
WHERE t.tx_time > NOW() - INTERVAL '24 hours'
ORDER BY txn_count_last_1hr DESC;


-- ============================================================
-- QUERY 2: Geographic Mismatch Detection
-- ============================================================
SELECT
    t.id        AS tx_id,
    c.name      AS customer_name,
    t.amount,
    t.location  AS tx_city,
    c.home_city,
    CASE
        WHEN t.location <> c.home_city THEN 'MISMATCH'
        ELSE 'OK'
    END         AS geo_status
FROM transactions t
JOIN customers c ON t.customer_id = c.id
WHERE t.amount > 10000
ORDER BY t.amount DESC;


-- ============================================================
-- QUERY 3: Spending Spike — Rolling 30-Day Average
-- ============================================================
SELECT
    id,
    customer_id,
    amount,
    ROUND(AVG(amount) OVER (
        PARTITION BY customer_id
        ORDER BY tx_time
        ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING
    ), 2) AS rolling_avg_30d,
    ROUND(
        amount / NULLIF(AVG(amount) OVER (
            PARTITION BY customer_id
            ORDER BY tx_time
            ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING
        ), 0),
    2) AS spike_ratio
FROM transactions
ORDER BY spike_ratio DESC NULLS LAST;


-- ============================================================
-- QUERY 4: Risk Score Calculation (Multi-rule combined)
-- ============================================================
SELECT
    t.id,
    c.name AS customer,
    t.amount,
    t.location,
    t.merchant_cat,
    (
        -- Rule 1: High amount
        CASE
            WHEN t.amount > 100000 THEN 40
            WHEN t.amount > 50000  THEN 25
            WHEN t.amount > 20000  THEN 10
            ELSE 0
        END
        -- Rule 2: Geo mismatch
        + CASE WHEN t.location <> c.home_city THEN 25 ELSE 0 END
        -- Rule 3: Risky merchant
        + CASE WHEN t.merchant_cat IN ('crypto','gambling') THEN 20 ELSE 0 END
        -- Rule 4: Night time
        + CASE
            WHEN EXTRACT(HOUR FROM t.tx_time) BETWEEN 1 AND 4
             AND t.amount > 30000 THEN 15
            ELSE 0
          END
    ) AS computed_risk_score
FROM transactions t
JOIN customers c ON t.customer_id = c.id
ORDER BY computed_risk_score DESC;


-- ============================================================
-- QUERY 5: Open Alert Summary by Customer
-- ============================================================
SELECT
    c.name,
    c.home_city,
    COUNT(fa.id)            AS total_alerts,
    COUNT(CASE WHEN fa.status = 'OPEN' THEN 1 END) AS open_alerts,
    MAX(fa.risk_score)      AS max_risk_score,
    SUM(t.amount)           AS total_flagged_amount
FROM customers c
LEFT JOIN fraud_alerts fa ON fa.customer_id = c.id
LEFT JOIN transactions t  ON t.id = fa.tx_id
GROUP BY c.id, c.name, c.home_city
ORDER BY open_alerts DESC, max_risk_score DESC;


-- ============================================================
-- QUERY 6: EXPLAIN ANALYZE — Optimize the frequency query
-- ============================================================
EXPLAIN ANALYZE
SELECT
    account_id,
    COUNT(*) AS txn_count
FROM transactions
WHERE tx_time > NOW() - INTERVAL '1 hour'
GROUP BY account_id
HAVING COUNT(*) > 5;
