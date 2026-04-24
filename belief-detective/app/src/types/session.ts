export type SubscriptionTier = 'free' | 'premium' | 'lifetime'
export type SessionStatus = 'active' | 'completed' | 'abandoned'
export type MessageRole = 'user' | 'assistant'

// Young's 5 Schema Domains
export type SchemaDomain =
  | 'Disconnection & Rejection'
  | 'Impaired Autonomy & Performance'
  | 'Impaired Limits'
  | 'Other-Directedness'
  | 'Overvigilance & Inhibition'

// Young's 18 Early Maladaptive Schemas (Young, Klosko & Weishaar, 2003)
export type BeliefCategory =
  // Domain 1: Disconnection & Rejection
  | 'Abandonment'
  | 'Mistrust/Abuse'
  | 'Emotional Deprivation'
  | 'Defectiveness/Shame'
  | 'Social Isolation'
  // Domain 2: Impaired Autonomy & Performance
  | 'Dependence/Incompetence'
  | 'Vulnerability to Harm'
  | 'Enmeshment'
  | 'Failure'
  // Domain 3: Impaired Limits
  | 'Entitlement/Grandiosity'
  | 'Insufficient Self-Control'
  // Domain 4: Other-Directedness
  | 'Subjugation'
  | 'Self-Sacrifice'
  | 'Approval-Seeking'
  // Domain 5: Overvigilance & Inhibition
  | 'Negativity/Pessimism'
  | 'Emotional Inhibition'
  | 'Unrelenting Standards'
  | 'Punitiveness'

// One answer per screener item: schema key → rating 1–4
export type ScreenerAnswers = Record<string, number>

export interface User {
  id: string
  clerk_user_id: string
  email: string
  subscription_tier: SubscriptionTier
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_status: string | null
  sessions_this_month: number
  month_reset_at: string
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  user_id: string
  status: SessionStatus
  initial_feeling: string
  screener_answers: ScreenerAnswers | null
  automatic_thought: string | null
  intermediate_belief: string | null
  core_belief_category: BeliefCategory | null
  core_belief_statement: string | null
  schema_domain: SchemaDomain | null
  belief_confidence: number | null
  reveal_triggered: boolean
  turn_count: number
  journal_entry: string | null
  created_at: string
  completed_at: string | null
}

export interface Message {
  id: string
  session_id: string
  role: MessageRole
  content: string
  turn_index: number
  created_at: string
}

export interface BeliefPattern {
  id: string
  user_id: string
  belief_category: BeliefCategory
  occurrence_count: number
  last_seen_at: string
  first_seen_at: string
}

export interface CoreBeliefRevealData {
  belief_category: BeliefCategory
  schema_domain: SchemaDomain
  belief_statement: string
  origin_note: string
  confidence: number
}
