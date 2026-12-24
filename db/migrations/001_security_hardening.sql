CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  unlocked BOOLEAN NOT NULL DEFAULT false,
  user_email TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE reports ADD COLUMN IF NOT EXISTS user_email TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_source TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_medium TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS utm_campaign TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS stripe_session_id TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'none';

CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at);
CREATE INDEX IF NOT EXISTS idx_reports_stripe_pi ON reports (stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_reports_stripe_sid ON reports (stripe_session_id) WHERE stripe_session_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS stripe_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
