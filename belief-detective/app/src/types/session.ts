export type SubscriptionTier = 'free' | 'premium' | 'lifetime'
export type SessionStatus = 'active' | 'completed' | 'abandoned'
export type MessageRole = 'user' | 'assistant'

export type BeliefCategory =
  | 'Unlovability'
  | 'Helplessness'
  | 'Worthlessness'
  | 'Abandonment'
  | 'Danger'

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
  automatic_thought: string | null
  intermediate_belief: string | null
  core_belief_category: BeliefCategory | null
  core_belief_statement: string | null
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
  belief_statement: string
  confidence: number
}
