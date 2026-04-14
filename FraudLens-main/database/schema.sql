-- ============================================================
-- FraudLens Database Schema (3NF Normalized)
-- PostgreSQL
-- ============================================================

-- Drop tables if re-running
DROP TABLE IF EXISTS fraud_alerts CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS accounts CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS rules_config CASCADE;

-- ============================================================
-- 1. CUSTOMERS
-- ============================================================
CREATE TABLE customers (
    id          VARCHAR(10)  PRIMARY KEY,           -- e.g. C001
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) UNIQUE NOT NULL,
    phone       VARCHAR(15),
    home_city   VARCHAR(80)  NOT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. ACCOUNTS
-- ============================================================
CREATE TABLE accounts (
    id            VARCHAR(10)    PRIMARY KEY,         -- e.g. ACC4821
    customer_id   VARCHAR(10)    NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    account_type  VARCHAR(20)    NOT NULL CHECK (account_type IN ('savings','current','salary')),
    balance       NUMERIC(15,2)  NOT NULL DEFAULT 0,
    opened_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    status        VARCHAR(10)    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','FROZEN','CLOSED'))
);

-- ============================================================
-- 3. TRANSACTIONS
-- ============================================================
CREATE TABLE transactions (
    id            VARCHAR(15)    PRIMARY KEY,         -- e.g. TX1001
    account_id    VARCHAR(10)    NOT NULL REFERENCES accounts(id),
    customer_id   VARCHAR(10)    NOT NULL REFERENCES customers(id),
    amount        NUMERIC(15,2)  NOT NULL CHECK (amount > 0),
    type          VARCHAR(20)    NOT NULL CHECK (type IN ('transfer','purchase','withdrawal','deposit')),
    location      VARCHAR(80)    NOT NULL,
    merchant_cat  VARCHAR(30)    NOT NULL DEFAULT 'retail',
    tx_time       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    flagged       BOOLEAN        NOT NULL DEFAULT FALSE,
    risk_score    SMALLINT       NOT NULL DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
    notes         TEXT
);

-- ============================================================
-- 4. FRAUD ALERTS
-- ============================================================
CREATE TABLE fraud_alerts (
    id            VARCHAR(15)    PRIMARY KEY,         -- e.g. FA100
    tx_id         VARCHAR(15)    NOT NULL REFERENCES transactions(id),
    customer_id   VARCHAR(10)    NOT NULL REFERENCES customers(id),
    rule_name     VARCHAR(100)   NOT NULL,
    risk_score    SMALLINT       NOT NULL,
    severity      VARCHAR(10)    NOT NULL CHECK (severity IN ('LOW','MEDIUM','HIGH')),
    status        VARCHAR(10)    NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','RESOLVED','FALSE_POSITIVE')),
    created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    resolved_at   TIMESTAMP
);

-- ============================================================
-- 5. RULES CONFIG
-- ============================================================
CREATE TABLE rules_config (
    id            SERIAL         PRIMARY KEY,
    rule_name     VARCHAR(100)   NOT NULL UNIQUE,
    description   TEXT,
    threshold     NUMERIC(15,2),
    enabled       BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES (for query performance)
-- ============================================================
CREATE INDEX idx_tx_account    ON transactions(account_id);
CREATE INDEX idx_tx_customer   ON transactions(customer_id);
CREATE INDEX idx_tx_time       ON transactions(tx_time);
CREATE INDEX idx_tx_amount     ON transactions(amount);
CREATE INDEX idx_tx_flagged    ON transactions(flagged);
CREATE INDEX idx_alert_cust    ON fraud_alerts(customer_id);
CREATE INDEX idx_alert_status  ON fraud_alerts(status);
CREATE INDEX idx_alert_risk    ON fraud_alerts(risk_score DESC);
CREATE INDEX idx_acc_customer  ON accounts(customer_id);

-- ============================================================
-- DONE
-- ============================================================
\echo 'Schema created successfully.'
