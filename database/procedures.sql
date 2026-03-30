-- ============================================================
-- FraudLens — Stored Procedures
-- Run AFTER schema.sql, seed.sql, and triggers.sql
-- ============================================================

-- ============================================================
-- PROCEDURE 1: Resolve a fraud alert
-- ============================================================
CREATE OR REPLACE PROCEDURE resolve_alert(p_alert_id VARCHAR)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE fraud_alerts
    SET status      = 'RESOLVED',
        resolved_at = NOW()
    WHERE id = p_alert_id
      AND status = 'OPEN';

    IF NOT FOUND THEN
        RAISE NOTICE 'Alert % not found or already resolved.', p_alert_id;
    ELSE
        RAISE NOTICE 'Alert % resolved successfully.', p_alert_id;
    END IF;
END;
$$;

-- Usage: CALL resolve_alert('FA100');


-- ============================================================
-- PROCEDURE 2: Resolve all open alerts for a customer
-- ============================================================
CREATE OR REPLACE PROCEDURE resolve_customer_alerts(p_customer_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    v_count INT;
BEGIN
    UPDATE fraud_alerts
    SET status      = 'RESOLVED',
        resolved_at = NOW()
    WHERE customer_id = p_customer_id
      AND status      = 'OPEN';

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RAISE NOTICE 'Resolved % alert(s) for customer %.', v_count, p_customer_id;
END;
$$;

-- Usage: CALL resolve_customer_alerts('C001');


-- ============================================================
-- PROCEDURE 3: Freeze a suspicious account
-- ============================================================
CREATE OR REPLACE PROCEDURE freeze_account(p_account_id VARCHAR, p_reason TEXT DEFAULT 'Fraud suspicion')
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE accounts
    SET status = 'FROZEN'
    WHERE id = p_account_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Account % does not exist.', p_account_id;
    END IF;

    RAISE NOTICE 'Account % frozen. Reason: %', p_account_id, p_reason;
END;
$$;

-- Usage: CALL freeze_account('ACC4821', 'Multiple fraud alerts');


-- ============================================================
-- FUNCTION 1: Get customer risk summary
-- Returns a table of risk stats per customer
-- ============================================================
CREATE OR REPLACE FUNCTION get_customer_risk_summary()
RETURNS TABLE (
    customer_id     VARCHAR,
    customer_name   VARCHAR,
    total_alerts    BIGINT,
    open_alerts     BIGINT,
    max_risk_score  SMALLINT,
    total_flagged   NUMERIC
) LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id,
        c.name,
        COUNT(fa.id),
        COUNT(fa.id) FILTER (WHERE fa.status = 'OPEN'),
        MAX(fa.risk_score),
        COALESCE(SUM(t.amount) FILTER (WHERE t.flagged = TRUE), 0)
    FROM customers c
    LEFT JOIN fraud_alerts fa ON fa.customer_id = c.id
    LEFT JOIN transactions  t  ON t.customer_id  = c.id
    GROUP BY c.id, c.name
    ORDER BY open_alerts DESC, max_risk_score DESC NULLS LAST;
END;
$$;

-- Usage: SELECT * FROM get_customer_risk_summary();


-- ============================================================
-- FUNCTION 2: Compute risk score for a given transaction
-- (Same logic as the trigger, callable standalone)
-- ============================================================
CREATE OR REPLACE FUNCTION compute_risk_score(
    p_customer_id  VARCHAR,
    p_amount       NUMERIC,
    p_location     VARCHAR,
    p_merchant_cat VARCHAR,
    p_tx_hour      INT DEFAULT 12
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
    v_home_city VARCHAR;
    v_avg_spend NUMERIC;
    v_score     INT := 0;
BEGIN
    SELECT home_city INTO v_home_city FROM customers WHERE id = p_customer_id;
    SELECT AVG(amount) INTO v_avg_spend FROM transactions
    WHERE customer_id = p_customer_id
      AND tx_time > NOW() - INTERVAL '30 days';

    -- Rule 1: High amount
    IF    p_amount > 100000 THEN v_score := v_score + 40;
    ELSIF p_amount > 50000  THEN v_score := v_score + 25;
    ELSIF p_amount > 20000  THEN v_score := v_score + 10;
    END IF;

    -- Rule 2: Geo mismatch
    IF v_home_city IS NOT NULL AND p_location <> v_home_city THEN
        v_score := v_score + 25;
    END IF;

    -- Rule 3: Spending spike
    IF v_avg_spend IS NOT NULL AND p_amount > v_avg_spend * 3 THEN
        v_score := v_score + 20;
    END IF;

    -- Rule 4: Risky merchant
    IF p_merchant_cat IN ('crypto', 'gambling', 'dark_market') THEN
        v_score := v_score + 20;
    END IF;

    -- Rule 5: Night-time
    IF p_tx_hour BETWEEN 1 AND 4 AND p_amount > 30000 THEN
        v_score := v_score + 15;
    END IF;

    RETURN LEAST(v_score, 100);
END;
$$;

-- Usage: SELECT compute_risk_score('C001', 150000, 'Delhi', 'retail', 14);


\echo 'All stored procedures and functions created successfully.'
