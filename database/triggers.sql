-- ============================================================
-- FraudLens — Database Triggers
-- Auto-flag transactions and insert fraud alerts
-- Run AFTER schema.sql and seed.sql
-- ============================================================

-- Helper: generate next alert ID
CREATE OR REPLACE FUNCTION next_alert_id()
RETURNS VARCHAR AS $$
DECLARE
    next_num INT;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 3) AS INT)), 99) + 1
    INTO next_num
    FROM fraud_alerts;
    RETURN 'FA' || next_num;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TRIGGER 1: High Amount Threshold
-- Fires when a single transaction > ₹1,00,000
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_high_amount()
RETURNS TRIGGER AS $$
DECLARE
    v_severity VARCHAR(10);
BEGIN
    IF NEW.amount > 100000 THEN
        -- Determine severity
        IF NEW.amount > 500000 THEN
            v_severity := 'HIGH';
        ELSIF NEW.amount > 200000 THEN
            v_severity := 'MEDIUM';
        ELSE
            v_severity := 'LOW';
        END IF;

        -- Update the transaction
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 40, 100);

        -- Insert alert
        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'High Amount Threshold', NEW.risk_score, v_severity, 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_high_amount
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_high_amount();

-- ============================================================
-- TRIGGER 2: Frequency Burst
-- Fires when same account has > 5 txns in last 1 hour
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_frequency()
RETURNS TRIGGER AS $$
DECLARE
    v_count INT;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM transactions
    WHERE account_id = NEW.account_id
      AND tx_time > NOW() - INTERVAL '1 hour';

    IF v_count >= 5 THEN
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 30, 100);

        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'Frequency Burst', NEW.risk_score, 'MEDIUM', 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_freq_check
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_frequency();

-- ============================================================
-- TRIGGER 3: Geographic Mismatch
-- Fires when transaction city != customer home city AND amount > 10K
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_geo_mismatch()
RETURNS TRIGGER AS $$
DECLARE
    v_home_city VARCHAR(80);
BEGIN
    SELECT home_city INTO v_home_city
    FROM customers
    WHERE id = NEW.customer_id;

    IF NEW.location <> v_home_city AND NEW.amount > 10000 THEN
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 25, 100);

        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'Geographic Mismatch', NEW.risk_score, 'MEDIUM', 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_geo_anom
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_geo_mismatch();

-- ============================================================
-- TRIGGER 4: Spending Spike
-- Fires when amount > 3x the customer's 30-day rolling average
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_spending_spike()
RETURNS TRIGGER AS $$
DECLARE
    v_avg NUMERIC(15,2);
BEGIN
    SELECT AVG(amount) INTO v_avg
    FROM transactions
    WHERE customer_id = NEW.customer_id
      AND tx_time > NOW() - INTERVAL '30 days';

    IF v_avg IS NOT NULL AND NEW.amount > (v_avg * 3) THEN
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 20, 100);

        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'Spending Spike', NEW.risk_score, 'MEDIUM', 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_spike_check
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_spending_spike();

-- ============================================================
-- TRIGGER 5: Night-Time High Value
-- Fires between 1AM–4AM for transactions > 50K
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_night_txn()
RETURNS TRIGGER AS $$
DECLARE
    v_hour INT;
BEGIN
    v_hour := EXTRACT(HOUR FROM NEW.tx_time);

    IF v_hour BETWEEN 1 AND 4 AND NEW.amount > 50000 THEN
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 15, 100);

        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'Night-Time High Value', NEW.risk_score, 'HIGH', 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_night_txn
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_night_txn();

-- ============================================================
-- TRIGGER 6: Risky Merchant Category
-- ============================================================
CREATE OR REPLACE FUNCTION trg_fn_risky_merchant()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.merchant_cat IN ('crypto', 'gambling', 'dark_market') AND NEW.amount > 5000 THEN
        NEW.flagged    := TRUE;
        NEW.risk_score := LEAST(NEW.risk_score + 20, 100);

        INSERT INTO fraud_alerts (id, tx_id, customer_id, rule_name, risk_score, severity, status)
        VALUES (next_alert_id(), NEW.id, NEW.customer_id, 'Risky Merchant Category', NEW.risk_score, 'MEDIUM', 'OPEN');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_risky_merchant
BEFORE INSERT ON transactions
FOR EACH ROW EXECUTE FUNCTION trg_fn_risky_merchant();

\echo 'All triggers created successfully.'
