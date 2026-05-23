-- ============================================================
-- ADVISOR AI — PostgreSQL Database Schema
-- Using VARCHAR(50) primary keys for compatibility with mock data service
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS advisors (
    id              VARCHAR(50) PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    branch          VARCHAR(100) NOT NULL,
    aum             DECIMAL(18,2) NOT NULL DEFAULT 0,
    role            VARCHAR(50) NOT NULL CHECK (role IN ('advisor','compliance_officer','ops','admin')),
    hashed_password TEXT NOT NULL,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
    id           VARCHAR(50) PRIMARY KEY,
    advisor_id   VARCHAR(50) NOT NULL REFERENCES advisors(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    email        VARCHAR(255) NOT NULL,
    phone        VARCHAR(30),
    risk_profile VARCHAR(30) NOT NULL CHECK (risk_profile IN ('conservative','moderate','aggressive','very_aggressive')),
    aum          DECIMAL(18,2) NOT NULL DEFAULT 0,
    segment      VARCHAR(50) NOT NULL CHECK (segment IN ('mass_market','mass_affluent','hni','ultra_hni','institutional')),
    life_stage   VARCHAR(50),
    last_contact DATE,
    onboarded_at DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts (
    id             VARCHAR(50) PRIMARY KEY,
    client_id      VARCHAR(50) NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    account_number VARCHAR(20) UNIQUE NOT NULL,
    account_type   VARCHAR(50) NOT NULL CHECK (account_type IN ('individual','joint','ira','roth_ira','401k','trust','institutional')),
    balance        DECIMAL(18,2) NOT NULL DEFAULT 0,
    currency       CHAR(3) NOT NULL DEFAULT 'USD',
    is_margin      BOOLEAN DEFAULT FALSE,
    opened_at      DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holdings (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id    VARCHAR(50) NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    ticker        VARCHAR(20) NOT NULL,
    asset_class   VARCHAR(50) NOT NULL CHECK (asset_class IN ('equity','fixed_income','etf','mutual_fund','alternative','cash','options')),
    sector        VARCHAR(100),
    geography     VARCHAR(100) DEFAULT 'US',
    quantity      DECIMAL(18,6) NOT NULL,
    avg_cost      DECIMAL(18,4) NOT NULL,
    current_price DECIMAL(18,4) NOT NULL,
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id        VARCHAR(50) NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    ticker            VARCHAR(20) NOT NULL,
    type              VARCHAR(20) NOT NULL CHECK (type IN ('buy','sell','dividend','interest','transfer_in','transfer_out','fee')),
    quantity          DECIMAL(18,6) NOT NULL,
    price             DECIMAL(18,4) NOT NULL,
    commission        DECIMAL(10,2) DEFAULT 0,
    executed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    settlement_date   DATE,
    compliance_status VARCHAR(20) DEFAULT 'pending' CHECK (compliance_status IN ('pending','approved','flagged','rejected')),
    notes             TEXT,
    created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS compliance_rules (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_code       VARCHAR(50) UNIQUE NOT NULL,
    description     TEXT NOT NULL,
    rule_type       VARCHAR(50) NOT NULL CHECK (rule_type IN ('suitability','concentration','restricted_list','pdl','kyc','aml','margin','best_execution')),
    severity        VARCHAR(20) NOT NULL CHECK (severity IN ('low','medium','high','critical')),
    regulation_ref  VARCHAR(100),
    threshold_value DECIMAL(10,4),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS compliance_violations (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advisor_id     VARCHAR(50) NOT NULL REFERENCES advisors(id),
    client_id      VARCHAR(50) REFERENCES clients(id),
    rule_id        UUID NOT NULL REFERENCES compliance_rules(id),
    transaction_id UUID REFERENCES transactions(id),
    status         VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open','under_review','resolved','escalated','dismissed')),
    description    TEXT,
    detected_at    TIMESTAMPTZ DEFAULT NOW(),
    resolved_at    TIMESTAMPTZ,
    created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_sessions (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advisor_id    VARCHAR(50) NOT NULL REFERENCES advisors(id) ON DELETE CASCADE,
    session_start TIMESTAMPTZ DEFAULT NOW(),
    session_end   TIMESTAMPTZ,
    message_count INTEGER DEFAULT 0,
    context_type  VARCHAR(50) DEFAULT 'general'
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role       VARCHAR(20) NOT NULL CHECK (role IN ('user','assistant','system','tool')),
    content    TEXT NOT NULL,
    intent     VARCHAR(50),
    tools_used JSONB DEFAULT '[]',
    sources    JSONB DEFAULT '[]',
    tokens_in  INTEGER,
    tokens_out INTEGER,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advisor_id  VARCHAR(50) REFERENCES advisors(id),
    action_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id   VARCHAR(100),
    details     JSONB DEFAULT '{}',
    ip_address  INET,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS life_events (
    id               VARCHAR(50) PRIMARY KEY,
    client_id        VARCHAR(50) NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    event_type       VARCHAR(100) NOT NULL CHECK (event_type IN ('marriage','divorce','birth','death','retirement','job_change','home_purchase','inheritance','college','business_sale')),
    description      TEXT,
    detected_at      TIMESTAMPTZ DEFAULT NOW(),
    event_date       DATE,
    source           VARCHAR(100) DEFAULT 'ai_detected',
    confidence_score DECIMAL(4,3),
    actioned         BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS nba_recommendations (
    id          VARCHAR(50) PRIMARY KEY,
    client_id   VARCHAR(50) NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    advisor_id  VARCHAR(50) NOT NULL REFERENCES advisors(id),
    action_type VARCHAR(100) NOT NULL,
    product     VARCHAR(200),
    rationale   TEXT NOT NULL,
    priority    INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 5),
    status      VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending','presented','accepted','declined','expired')),
    expires_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS market_data (
    ticker       VARCHAR(20) PRIMARY KEY,
    company_name VARCHAR(255),
    last_price   DECIMAL(18,4),
    change_pct   DECIMAL(8,4),
    volume       BIGINT,
    market_cap   DECIMAL(20,2),
    pe_ratio     DECIMAL(10,2),
    sector       VARCHAR(100),
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_clients_advisor ON clients(advisor_id);
CREATE INDEX IF NOT EXISTS idx_accounts_client ON accounts(client_id);
CREATE INDEX IF NOT EXISTS idx_holdings_account ON holdings(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_violations_advisor ON compliance_violations(advisor_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_audit_advisor ON audit_log(advisor_id);
CREATE INDEX IF NOT EXISTS idx_nba_client ON nba_recommendations(client_id);
