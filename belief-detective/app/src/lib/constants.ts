export const FREE_SESSIONS_PER_MONTH = 3

export const BELIEF_CATEGORIES = [
  'Unlovability',
  'Helplessness',
  'Worthlessness',
  'Abandonment',
  'Danger',
] as const

export const BELIEF_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Unlovability: 'A deep sense of being fundamentally unworthy of love or connection',
  Helplessness: 'A belief that you are powerless or unable to cope with challenges',
  Worthlessness: 'A feeling of being defective, a failure, or not good enough',
  Abandonment: 'A fear that people will always leave or that you will end up alone',
  Danger: 'A sense that the world is unsafe or that something bad will happen',
}

export const MAX_SESSION_TURNS = 12
export const REVEAL_CONFIDENCE_THRESHOLD = 0.75
