import type { BeliefCategory, SchemaDomain } from '@/types/session'

export const FREE_SESSIONS_PER_MONTH = 3
export const MAX_SESSION_TURNS = 14

// ─────────────────────────────────────────────────────────────
// Young's Schema Therapy taxonomy
// Source: Young, J.E., Klosko, J.S., & Weishaar, M.E. (2003).
// Schema Therapy: A Practitioner's Guide. Guilford Press.
// ─────────────────────────────────────────────────────────────

export const SCHEMA_DOMAINS: SchemaDomain[] = [
  'Disconnection & Rejection',
  'Impaired Autonomy & Performance',
  'Impaired Limits',
  'Other-Directedness',
  'Overvigilance & Inhibition',
]

export const SCHEMA_BY_DOMAIN: Record<SchemaDomain, BeliefCategory[]> = {
  'Disconnection & Rejection': [
    'Abandonment',
    'Mistrust/Abuse',
    'Emotional Deprivation',
    'Defectiveness/Shame',
    'Social Isolation',
  ],
  'Impaired Autonomy & Performance': [
    'Dependence/Incompetence',
    'Vulnerability to Harm',
    'Enmeshment',
    'Failure',
  ],
  'Impaired Limits': ['Entitlement/Grandiosity', 'Insufficient Self-Control'],
  'Other-Directedness': ['Subjugation', 'Self-Sacrifice', 'Approval-Seeking'],
  'Overvigilance & Inhibition': [
    'Negativity/Pessimism',
    'Emotional Inhibition',
    'Unrelenting Standards',
    'Punitiveness',
  ],
}

// Reverse lookup: schema → domain
export const SCHEMA_TO_DOMAIN: Record<BeliefCategory, SchemaDomain> = Object.entries(
  SCHEMA_BY_DOMAIN
).reduce(
  (acc, [domain, schemas]) => {
    schemas.forEach((s) => (acc[s as BeliefCategory] = domain as SchemaDomain))
    return acc
  },
  {} as Record<BeliefCategory, SchemaDomain>
)

export interface SchemaInfo {
  description: string
  coreStatement: string
  typicalOrigin: string
}

export const SCHEMA_INFO: Record<BeliefCategory, SchemaInfo> = {
  // Domain 1: Disconnection & Rejection
  Abandonment: {
    description: 'A belief that significant others will not be reliably present — they will leave, die, or be unpredictable.',
    coreStatement: 'People I depend on will eventually leave or not be there for me.',
    typicalOrigin: 'Early loss, inconsistent caregiving, or a parent who was emotionally unstable.',
  },
  'Mistrust/Abuse': {
    description: 'An expectation that others will hurt, abuse, manipulate, or take advantage.',
    coreStatement: 'People will hurt me or use me if I let them get close.',
    typicalOrigin: 'Childhood abuse, betrayal by caregivers, or growing up in an unsafe environment.',
  },
  'Emotional Deprivation': {
    description: 'A belief that one\'s need for emotional support will never be adequately met by others.',
    coreStatement: 'No one will ever truly understand, nurture, or care for me the way I need.',
    typicalOrigin: 'Emotionally cold or unavailable caregivers who did not respond to emotional needs.',
  },
  'Defectiveness/Shame': {
    description: 'A feeling of being fundamentally flawed, bad, unwanted, or inferior — and that this would be exposed if others got close.',
    coreStatement: 'I am deeply flawed. If people really knew me, they would reject me.',
    typicalOrigin: 'Chronic criticism, rejection, or shaming by parents or peers during childhood.',
  },
  'Social Isolation': {
    description: 'A belief that one is isolated from the world, different from other people, and not part of any community.',
    coreStatement: 'I am fundamentally different and don\'t belong anywhere.',
    typicalOrigin: 'Being different in some obvious way growing up, or not fitting in with family or peer groups.',
  },

  // Domain 2: Impaired Autonomy & Performance
  'Dependence/Incompetence': {
    description: 'A belief that one is unable to handle everyday responsibilities competently without help from others.',
    coreStatement: 'I cannot manage on my own — I need others to survive.',
    typicalOrigin: 'Overprotective or undermining parenting that prevented developing confidence in one\'s own abilities.',
  },
  'Vulnerability to Harm': {
    description: 'An exaggerated fear that catastrophe could strike at any time — medical, emotional, external, or financial.',
    coreStatement: 'Something terrible is about to happen and I won\'t be able to cope.',
    typicalOrigin: 'A parent who was excessively fearful, or early experiences of unpredictable danger.',
  },
  Enmeshment: {
    description: 'An excessive emotional involvement and closeness with others — often parents — at the expense of full individual identity.',
    coreStatement: 'I cannot have a separate life and identity from the people I\'m deeply close to.',
    typicalOrigin: 'A parent who lived through the child, or who discouraged independence and outside relationships.',
  },
  Failure: {
    description: 'A belief that one has failed, will inevitably fail, or is fundamentally inadequate compared to peers.',
    coreStatement: 'I am a failure. I haven\'t achieved what I should have, and I never will.',
    typicalOrigin: 'Harsh criticism for failures, lack of encouragement, or learning difficulties that went unsupported.',
  },

  // Domain 3: Impaired Limits
  'Entitlement/Grandiosity': {
    description: 'A belief that one is superior to others and entitled to special rights and privileges, without reciprocal responsibilities.',
    coreStatement: 'I am special and shouldn\'t be bound by the rules or limits that apply to others.',
    typicalOrigin: 'Indulgent parenting where normal limits were not set, or excessive praise without accountability.',
  },
  'Insufficient Self-Control': {
    description: 'A pervasive difficulty tolerating frustration and exercising sufficient self-control and self-discipline.',
    coreStatement: 'I cannot tolerate discomfort or control my impulses the way others seem to.',
    typicalOrigin: 'Parents who modelled poor self-control, or failed to teach frustration tolerance.',
  },

  // Domain 4: Other-Directedness
  Subjugation: {
    description: 'An excessive surrender of control to others — suppressing one\'s own needs, feelings, or choices — to avoid anger, retaliation, or abandonment.',
    coreStatement: 'My needs and feelings don\'t matter. I must comply to keep the peace.',
    typicalOrigin: 'Controlling or abusive caregivers where expressing needs or opinions was unsafe.',
  },
  'Self-Sacrifice': {
    description: 'An excessive focus on voluntarily meeting the needs of others at the expense of one\'s own needs and satisfactions.',
    coreStatement: 'Other people\'s needs always matter more than mine. Taking for myself is selfish.',
    typicalOrigin: 'Growing up as a caretaker, or being taught that expressing one\'s own needs was wrong or burdensome.',
  },
  'Approval-Seeking': {
    description: 'An excessive emphasis on gaining approval, recognition, or attention from other people at the expense of developing a secure sense of self.',
    coreStatement: 'I need other people\'s approval and acceptance to feel okay about who I am.',
    typicalOrigin: 'Conditional parental love, or environments where love and approval depended on performance.',
  },

  // Domain 5: Overvigilance & Inhibition
  'Negativity/Pessimism': {
    description: 'A pervasive, lifelong focus on the negative aspects of life while minimising the positive.',
    coreStatement: 'Things will always go wrong. If something good happens, something bad is coming.',
    typicalOrigin: 'A chronically worried or pessimistic parent, or repeated early experiences of disappointment.',
  },
  'Emotional Inhibition': {
    description: 'The excessive inhibition of spontaneous action, feeling, or communication — usually to avoid disapproval, shame, or loss of control.',
    coreStatement: 'It\'s not safe or acceptable to show my real feelings or be spontaneous.',
    typicalOrigin: 'A family where emotions were not expressed, or where emotional expression was punished or shamed.',
  },
  'Unrelenting Standards': {
    description: 'A belief that one must strive to meet very high internalized standards of behaviour and performance, usually to avoid criticism.',
    coreStatement: 'I must always do more and be better. What I\'ve done is never quite good enough.',
    typicalOrigin: 'High-achieving families where conditional love was tied to performance and achievement.',
  },
  Punitiveness: {
    description: 'A belief that people (including oneself) should be harshly punished for making mistakes.',
    coreStatement: 'I deserve to be harshly judged and punished when I make mistakes.',
    typicalOrigin: 'A harsh, critical, or punishing parent who did not allow for mistakes or imperfection.',
  },
}

// ─────────────────────────────────────────────────────────────
// Pre-session screener
// Items are simplified/paraphrased from Young Schema Questionnaire
// concepts (Young, 2005). Not a clinical diagnostic instrument.
// ─────────────────────────────────────────────────────────────

export interface ScreenerItem {
  id: string
  schema: BeliefCategory
  statement: string
}

export const SCREENER_ITEMS: ScreenerItem[] = [
  {
    id: 'abandonment',
    schema: 'Abandonment',
    statement: 'I worry that people I care about will leave me or not be there when I need them.',
  },
  {
    id: 'defectiveness',
    schema: 'Defectiveness/Shame',
    statement: 'I feel that I am fundamentally flawed or unworthy, and worry others would reject me if they really knew me.',
  },
  {
    id: 'failure',
    schema: 'Failure',
    statement: 'I feel that I have not achieved as much as I should have, or that I will ultimately fail compared to others.',
  },
  {
    id: 'vulnerability',
    schema: 'Vulnerability to Harm',
    statement: 'I often feel that something bad is about to happen to me that I won\'t be able to handle.',
  },
  {
    id: 'self_sacrifice',
    schema: 'Self-Sacrifice',
    statement: 'I put other people\'s needs before my own, even when it costs me significantly.',
  },
  {
    id: 'approval',
    schema: 'Approval-Seeking',
    statement: 'I need other people\'s approval or recognition to feel okay about myself.',
  },
  {
    id: 'standards',
    schema: 'Unrelenting Standards',
    statement: 'I hold myself to very high standards and feel what I do is never quite good enough.',
  },
  {
    id: 'isolation',
    schema: 'Social Isolation',
    statement: 'I feel disconnected or different from other people, like I don\'t truly belong anywhere.',
  },
  {
    id: 'mistrust',
    schema: 'Mistrust/Abuse',
    statement: 'I find it hard to trust that people have genuinely good intentions towards me.',
  },
]

export const SCREENER_LABELS: Record<number, string> = {
  1: 'Not like me',
  2: 'Slightly like me',
  3: 'Mostly like me',
  4: 'Completely like me',
}

// Domain colors (Tailwind classes)
export const DOMAIN_COLORS: Record<SchemaDomain, { badge: string; bar: string }> = {
  'Disconnection & Rejection': { badge: 'bg-rose-100 text-rose-700 border-rose-200', bar: 'bg-rose-400' },
  'Impaired Autonomy & Performance': { badge: 'bg-amber-100 text-amber-700 border-amber-200', bar: 'bg-amber-400' },
  'Impaired Limits': { badge: 'bg-orange-100 text-orange-700 border-orange-200', bar: 'bg-orange-400' },
  'Other-Directedness': { badge: 'bg-violet-100 text-violet-700 border-violet-200', bar: 'bg-violet-400' },
  'Overvigilance & Inhibition': { badge: 'bg-sky-100 text-sky-700 border-sky-200', bar: 'bg-sky-400' },
}
