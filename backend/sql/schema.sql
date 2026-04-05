CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       email VARCHAR(255) NOT NULL UNIQUE,
                       password_hash TEXT NOT NULL,
                       full_name VARCHAR(150) NOT NULL,
                       role VARCHAR(50) NOT NULL DEFAULT 'account_manager',
                       is_active BOOLEAN NOT NULL DEFAULT TRUE,
                       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       deleted_at TIMESTAMPTZ
);

CREATE TABLE clients (
                         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                         name VARCHAR(150) NOT NULL UNIQUE,
                         industry VARCHAR(100),
                         website TEXT,
                         contact_name VARCHAR(150),
                         contact_email VARCHAR(255),
                         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                         updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                         deleted_at TIMESTAMPTZ
);

CREATE TABLE campaigns (
                           id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                           client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
                           name VARCHAR(200) NOT NULL,
                           status VARCHAR(30) NOT NULL DEFAULT 'draft',
                           objective VARCHAR(30),
                           platform VARCHAR(50),
                           budget NUMERIC(12,2) NOT NULL CHECK (budget >= 0),
                           spend NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (spend >= 0),
                           impressions BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
                           clicks BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
                           conversions BIGINT NOT NULL DEFAULT 0 CHECK (conversions >= 0),
                           revenue NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (revenue >= 0),
                           start_date DATE,
                           end_date DATE,
                           created_by UUID REFERENCES users(id) ON DELETE SET NULL,
                           updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
                           created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                           updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                           deleted_at TIMESTAMPTZ,
                           CONSTRAINT campaigns_status_check CHECK (
                               status IN ('draft', 'active', 'paused', 'completed', 'archived')
                               ),
                           CONSTRAINT campaigns_objective_check CHECK (
                               objective IS NULL OR objective IN ('awareness', 'consideration', 'conversion')
                               )
);

CREATE TABLE campaign_daily_metrics (
                                        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                        campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
                                        metric_date DATE NOT NULL,
                                        impressions BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
                                        clicks BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
                                        conversions BIGINT NOT NULL DEFAULT 0 CHECK (conversions >= 0),
                                        spend NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (spend >= 0),
                                        revenue NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (revenue >= 0),
                                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                        UNIQUE (campaign_id, metric_date)
);

CREATE TABLE campaign_alert_rules (
                                      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                      campaign_id UUID NOT NULL UNIQUE REFERENCES campaigns(id) ON DELETE CASCADE,
                                      ctr_threshold NUMERIC(5,2) NOT NULL DEFAULT 1.00 CHECK (ctr_threshold >= 0),
                                      spend_threshold_percent NUMERIC(5,2) NOT NULL DEFAULT 90.00 CHECK (
                                          spend_threshold_percent >= 0 AND spend_threshold_percent <= 100
                                          ),
                                      conversion_drop_threshold NUMERIC(5,2),
                                      is_active BOOLEAN NOT NULL DEFAULT TRUE,
                                      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
                               id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                               campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
                               client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
                               rule_id UUID REFERENCES campaign_alert_rules(id) ON DELETE SET NULL,
                               type VARCHAR(50) NOT NULL,
                               severity VARCHAR(20) NOT NULL DEFAULT 'medium',
                               title VARCHAR(200) NOT NULL,
                               message TEXT NOT NULL,
                               metric_value NUMERIC(12,2),
                               threshold_value NUMERIC(12,2),
                               is_read BOOLEAN NOT NULL DEFAULT FALSE,
                               read_at TIMESTAMPTZ,
                               created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                               deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_campaigns_client_id ON campaigns(client_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_deleted_at ON campaigns(deleted_at);
CREATE INDEX idx_campaign_daily_metrics_campaign_date ON campaign_daily_metrics(campaign_id, metric_date DESC);
CREATE INDEX idx_notifications_campaign_id ON notifications(campaign_id);
CREATE INDEX idx_notifications_client_id ON notifications(client_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_clients_updated_at
    BEFORE UPDATE ON clients
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_campaigns_updated_at
    BEFORE UPDATE ON campaigns
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_campaign_alert_rules_updated_at
    BEFORE UPDATE ON campaign_alert_rules
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();