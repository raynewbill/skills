CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table mirrors Clerk user, extended with subscription info
CREATE TABLE users (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id         TEXT UNIQUE NOT NULL,
  email                 TEXT NOT NULL,
  subscription_tier     TEXT NOT NULL DEFAULT 'free'
                          CHECK (subscription_tier IN ('free', 'premium', 'lifetime')),
  stripe_customer_id    TEXT UNIQUE,
  stripe_subscription_id TEXT,
  subscription_status   TEXT DEFAULT 'inactive',
  sessions_this_month   INTEGER NOT NULL DEFAULT 0,
  month_reset_at        TIMESTAMPTZ NOT NULL DEFAULT date_trunc('month', NOW()) + INTERVAL '1 month',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One row per detective session
CREATE TABLE sessions (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status                TEXT NOT NULL DEFAULT 'active'
                          CHECK (status IN ('active', 'completed', 'abandoned')),
  initial_feeling       TEXT NOT NULL,
  automatic_thought     TEXT,
  intermediate_belief   TEXT,
  core_belief_category  TEXT,
  core_belief_statement TEXT,
  belief_confidence     NUMERIC(3,2),
  reveal_triggered      BOOLEAN DEFAULT FALSE,
  turn_count            INTEGER NOT NULL DEFAULT 0,
  journal_entry         TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at          TIMESTAMPTZ
);

-- Full conversation history per session
CREATE TABLE messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content     TEXT NOT NULL,
  turn_index  INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Aggregated belief category frequency per user (premium feature)
CREATE TABLE belief_patterns (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  belief_category  TEXT NOT NULL,
  occurrence_count INTEGER NOT NULL DEFAULT 1,
  last_seen_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  first_seen_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, belief_category)
);

-- Idempotency log for Stripe webhook events
CREATE TABLE stripe_events (
  stripe_event_id TEXT PRIMARY KEY,
  event_type      TEXT NOT NULL,
  processed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_created_at ON sessions(created_at DESC);
CREATE INDEX idx_messages_session_id ON messages(session_id);
CREATE INDEX idx_messages_turn_index ON messages(session_id, turn_index);
CREATE INDEX idx_belief_patterns_user_id ON belief_patterns(user_id);

-- Row-Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE belief_patterns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_row" ON users
  FOR ALL USING (clerk_user_id = auth.jwt()->>'sub');

CREATE POLICY "sessions_own" ON sessions
  FOR ALL USING (
    user_id = (SELECT id FROM users WHERE clerk_user_id = auth.jwt()->>'sub')
  );

CREATE POLICY "messages_via_session" ON messages
  FOR ALL USING (
    session_id IN (
      SELECT s.id FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE u.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "belief_patterns_own" ON belief_patterns
  FOR ALL USING (
    user_id = (SELECT id FROM users WHERE clerk_user_id = auth.jwt()->>'sub')
  );

-- Reset monthly session count (call via scheduled function on 1st of each month)
CREATE OR REPLACE FUNCTION reset_monthly_sessions()
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE users
  SET sessions_this_month = 0,
      month_reset_at = date_trunc('month', NOW()) + INTERVAL '1 month'
  WHERE month_reset_at <= NOW() AND subscription_tier = 'free';
END;
$$;

-- Increment session count for a user (called from /api/session)
CREATE OR REPLACE FUNCTION increment_user_sessions(user_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE users
  SET sessions_this_month = sessions_this_month + 1
  WHERE id = user_id;
END;
$$;
