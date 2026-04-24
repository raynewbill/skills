-- Add screener_answers: stores user's pre-session self-ratings (JSON object)
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS screener_answers JSONB;

-- Add schema_domain: the Young schema domain for the identified belief
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS schema_domain TEXT;

-- Add schema_domain to belief_patterns for domain-level aggregation
ALTER TABLE belief_patterns
  ADD COLUMN IF NOT EXISTS schema_domain TEXT;

-- Index for domain-level pattern queries
CREATE INDEX IF NOT EXISTS idx_belief_patterns_domain
  ON belief_patterns(user_id, schema_domain);

COMMENT ON COLUMN sessions.screener_answers IS
  'Pre-session self-report ratings (1–4) per schema item. Inspired by Young Schema Questionnaire concepts (Young, 2005). Not a clinical assessment.';

COMMENT ON COLUMN sessions.schema_domain IS
  'Young Schema Therapy domain (Young, Klosko & Weishaar, 2003). One of 5 domains.';
