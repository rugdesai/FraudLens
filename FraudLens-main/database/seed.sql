-- ============================================================
-- FraudLens Sample Data
-- Run AFTER schema.sql
-- ============================================================

-- CUSTOMERS
INSERT INTO customers (id, name, email, phone, home_city) VALUES
('C001', 'Priya Sharma',   'priya.sharma@email.com',   '9876543210', 'Mumbai'),
('C002', 'Arjun Mehta',    'arjun.mehta@email.com',    '9123456780', 'Delhi'),
('C003', 'Sneha Nair',     'sneha.nair@email.com',     '9988776655', 'Bangalore'),
('C004', 'Rohit Verma',    'rohit.verma@email.com',    '9001122334', 'Chennai'),
('C005', 'Ananya Das',     'ananya.das@email.com',     '9445566778', 'Kolkata'),
('C006', 'Vikram Patel',   'vikram.patel@email.com',   '9867453210', 'Ahmedabad'),
('C007', 'Kavitha Reddy',  'kavitha.reddy@email.com',  '9786453120', 'Hyderabad'),
('C008', 'Siddharth Jain', 'siddharth.jain@email.com', '9654321890', 'Jaipur');

-- ACCOUNTS
INSERT INTO accounts (id, customer_id, account_type, balance) VALUES
('ACC4821', 'C001', 'savings',  125000.00),
('ACC3374', 'C002', 'current',  480000.00),
('ACC7891', 'C003', 'salary',    62000.00),
('ACC2210', 'C004', 'savings',  870000.00),
('ACC6643', 'C005', 'savings',   43000.00),
('ACC8820', 'C006', 'current',  310000.00),
('ACC1195', 'C007', 'salary',   150000.00),
('ACC5503', 'C008', 'savings',   75000.00);

-- RULES CONFIG
INSERT INTO rules_config (rule_name, description, threshold, enabled) VALUES
('High Amount Threshold',    'Flag single transaction above threshold',            100000, TRUE),
('Frequency Burst',          'Flag if > 5 transactions in 1 hour from same acct',  5,      TRUE),
('Spending Spike',           'Flag transaction > 3x customer 30-day average',       3,      TRUE),
('Geographic Mismatch',      'Flag transaction from city != customer home city',     10000,  TRUE),
('Night-Time High Value',    'Flag high-value transactions between 1AM and 4AM',    50000,  FALSE),
('Risky Merchant Category',  'Flag transactions at crypto/gambling merchants',       5000,   TRUE);

-- TRANSACTIONS (sample — mix of clean and flagged)
INSERT INTO transactions (id, account_id, customer_id, amount, type, location, merchant_cat, tx_time, flagged, risk_score) VALUES
-- Normal transactions
('TX1001', 'ACC4821', 'C001',   5200.00, 'purchase',    'Mumbai',    'retail',   NOW() - INTERVAL '2 days',  FALSE, 5),
('TX1002', 'ACC3374', 'C002',  18000.00, 'transfer',    'Delhi',     'retail',   NOW() - INTERVAL '3 days',  FALSE, 10),
('TX1003', 'ACC7891', 'C003',   3500.00, 'purchase',    'Bangalore', 'online',   NOW() - INTERVAL '1 day',   FALSE, 0),
('TX1004', 'ACC2210', 'C004',  40000.00, 'withdrawal',  'Chennai',   'atm',      NOW() - INTERVAL '5 days',  FALSE, 15),
('TX1005', 'ACC6643', 'C005',   2100.00, 'purchase',    'Kolkata',   'retail',   NOW() - INTERVAL '4 days',  FALSE, 0),

-- High amount flagged
('TX1006', 'ACC8820', 'C006', 150000.00, 'transfer',    'Ahmedabad', 'retail',   NOW() - INTERVAL '1 day',   TRUE,  65),
('TX1007', 'ACC2210', 'C004', 220000.00, 'withdrawal',  'Chennai',   'atm',      NOW() - INTERVAL '2 days',  TRUE,  80),

-- Geographic mismatch flagged
('TX1008', 'ACC4821', 'C001',  45000.00, 'purchase',    'Delhi',     'luxury',   NOW() - INTERVAL '12 hours', TRUE, 55),
('TX1009', 'ACC7891', 'C003',  25000.00, 'transfer',    'Mumbai',    'online',   NOW() - INTERVAL '6 hours',  TRUE, 45),

-- Crypto/gambling flagged
('TX1010', 'ACC3374', 'C002',  12000.00, 'purchase',    'Delhi',     'crypto',   NOW() - INTERVAL '3 hours',  TRUE, 60),
('TX1011', 'ACC5503', 'C008',   8000.00, 'purchase',    'Jaipur',    'gambling', NOW() - INTERVAL '1 hour',   TRUE, 50),

-- Night time high value
('TX1012', 'ACC1195', 'C007',  75000.00, 'transfer',    'Hyderabad', 'retail',   NOW() - INTERVAL '20 hours', TRUE, 70),

-- Spending spike
('TX1013', 'ACC6643', 'C005',  85000.00, 'purchase',    'Kolkata',   'luxury',   NOW() - INTERVAL '8 hours',  TRUE, 75),
('TX1014', 'ACC4821', 'C001',   4800.00, 'purchase',    'Mumbai',    'retail',   NOW() - INTERVAL '30 minutes', FALSE, 0),
('TX1015', 'ACC3374', 'C002',  16000.00, 'transfer',    'Delhi',     'online',   NOW() - INTERVAL '15 minutes', FALSE, 10);

-- FRAUD ALERTS (matching flagged transactions above)
INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status) VALUES
('FA100', 'TX1006', 'C006', 'High Amount Threshold',   65, 'MEDIUM', 'OPEN'),
('FA101', 'TX1007', 'C004', 'High Amount Threshold',   80, 'HIGH',   'OPEN'),
('FA102', 'TX1008', 'C001', 'Geographic Mismatch',     55, 'MEDIUM', 'OPEN'),
('FA103', 'TX1009', 'C003', 'Geographic Mismatch',     45, 'LOW',    'RESOLVED'),
('FA104', 'TX1010', 'C002', 'Risky Merchant Category', 60, 'MEDIUM', 'OPEN'),
('FA105', 'TX1011', 'C008', 'Risky Merchant Category', 50, 'MEDIUM', 'OPEN'),
('FA106', 'TX1012', 'C007', 'Night-Time High Value',   70, 'HIGH',   'OPEN'),
('FA107', 'TX1013', 'C005', 'Spending Spike',          75, 'HIGH',   'OPEN');

\echo 'Seed data inserted successfully.'
