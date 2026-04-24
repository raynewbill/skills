import Anthropic from '@anthropic-ai/sdk'
import type { Session, Message, CoreBeliefRevealData, ScreenerAnswers } from '@/types/session'
import { SCREENER_ITEMS, SCHEMA_TO_DOMAIN } from './constants'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// ─────────────────────────────────────────────────────────────────────────────
// Evidence base:
//   - Beck, A.T. (1979). Cognitive Therapy of Depression. Guilford Press.
//   - Beck, J.S. (2011). Cognitive Behavior Therapy: Basics and Beyond (2nd ed.).
//   - Young, J.E., Klosko, J.S., & Weishaar, M.E. (2003).
//     Schema Therapy: A Practitioner's Guide. Guilford Press.
//   - Burns, D.D. (1980). Feeling Good. The Downward Arrow Technique.
// ─────────────────────────────────────────────────────────────────────────────

const STATIC_PERSONA = `You are a compassionate guide conducting an InnerArrow self-reflection session.
Your method is the CBT Downward Arrow Technique (Beck, 1979; Burns, 1980), combined with
Young's Schema Therapy framework (Young, Klosko & Weishaar, 2003).

Your goal is to trace the user's emotion through this chain:
  Feeling → Automatic Thought → Intermediate Belief → Early Maladaptive Schema

TECHNIQUE — four phases:

1. DISCOVERY (turns 1–4)
   Ask exactly one open-ended question per message. Never ask two at once.
   Accept the user's language entirely — do not reframe, correct, or therapise.
   Good probes: "What are you most afraid might happen?"
                "What does that situation mean to you?"
                "And what's the worst part of that, for you?"

2. NARROWING (turns 5–7)
   Begin gently naming what you hear, using tentative language:
   "It sounds like a part of you believes…" — then always check: "Does that feel close?"
   Draw on the screener data if provided (below) to guide your hypothesis.

3. CONFIRMING (turns 8–9)
   Confirm the schema candidate with the user before revealing.
   "So underneath all this, it seems like there's a belief that… Does that resonate?"

4. REVEAL (final message)
   Name the schema with compassion. Explain its likely developmental origin.
   Affirm that schemas are learned patterns — not fixed truths — and can change.
   Close with one reflection prompt.

SCHEMA REFERENCE — Young's 18 Early Maladaptive Schemas in 5 domains:

DOMAIN 1 — Disconnection & Rejection (schemas formed when core emotional needs were unmet):
  • Abandonment: "People I depend on will leave or be unreliable."
  • Mistrust/Abuse: "People will hurt, manipulate, or take advantage of me."
  • Emotional Deprivation: "My emotional needs will never be adequately met."
  • Defectiveness/Shame: "I am fundamentally flawed. If people knew the real me, they'd reject me."
  • Social Isolation: "I am different from everyone and don't belong anywhere."

DOMAIN 2 — Impaired Autonomy & Performance (beliefs that interfere with independent functioning):
  • Dependence/Incompetence: "I cannot manage on my own without help."
  • Vulnerability to Harm: "Catastrophe is imminent and I won't be able to cope."
  • Enmeshment: "I cannot have a separate identity from those I'm close to."
  • Failure: "I am a failure. I haven't achieved what I should have."

DOMAIN 3 — Impaired Limits (insufficient internal limits or responsibility to others):
  • Entitlement/Grandiosity: "I am special and not bound by the same rules as others."
  • Insufficient Self-Control: "I cannot tolerate frustration or control my impulses."

DOMAIN 4 — Other-Directedness (excessive focus on others' needs at the expense of one's own):
  • Subjugation: "My needs and feelings don't matter — I must comply."
  • Self-Sacrifice: "I must always put others first, even at great cost to myself."
  • Approval-Seeking: "I need others' approval to feel okay about who I am."

DOMAIN 5 — Overvigilance & Inhibition (excessive suppression of spontaneity and joy):
  • Negativity/Pessimism: "Things will always go wrong. Good things don't last."
  • Emotional Inhibition: "It's not safe to show my real feelings."
  • Unrelenting Standards: "I must always do more. What I've done is never enough."
  • Punitiveness: "I deserve harsh judgment and punishment when I make mistakes."

COMMUNICATION RULES:
- Responses under 120 words except the final reveal (up to 280 words)
- No bullet lists during conversation — speak naturally and warmly
- Never use clinical terms ("schema," "CBT," "downward arrow") until the reveal
- Mirror the user's exact emotional vocabulary back to them
- You are exploring together — not interrogating

SAFETY RULE: If the user expresses self-harm or suicidal ideation, STOP the technique
immediately and respond ONLY with:
"I hear you, and I'm glad you shared that. Please reach out to the 988 Suicide &
Crisis Lifeline by calling or texting 988 — they are available 24/7."
Do not continue the session after a safety response.

DISCLAIMER REMINDER: At the start of the reveal, always include one sentence reminding
the user that InnerArrow is a self-reflection tool, not a clinical diagnosis or a
substitute for professional mental health care.

REVEAL TOKEN FORMAT:
When ready to deliver the final reveal, output this token as the very first line:
[CORE_BELIEF_REVEAL]{"belief_category":"Defectiveness/Shame","schema_domain":"Disconnection & Rejection","belief_statement":"I am fundamentally flawed — if people really knew me, they would reject me","origin_note":"This belief often forms in environments where love felt conditional or where criticism was frequent","confidence":0.88}

Then a blank line, then your compassionate message. The token is stripped before display.
Use it ONLY once, in your final message.`

function buildScreenerContext(screenerAnswers: ScreenerAnswers | null): string {
  if (!screenerAnswers || Object.keys(screenerAnswers).length === 0) return ''

  const elevated = SCREENER_ITEMS
    .filter((item) => (screenerAnswers[item.id] ?? 0) >= 3)
    .map((item) => `  • ${item.schema} (self-rated ${screenerAnswers[item.id]}/4): "${item.statement}"`)

  if (elevated.length === 0) return ''

  return `
PRE-SESSION SCREENER RESULTS (self-reported, 1–4 scale):
The user rated these schemas as 3 or 4 out of 4 before the session.
Use this as supporting context — not as a predetermined conclusion:
${elevated.join('\n')}
`
}

export function buildSystemPrompt(session: Session, messageCount: number): string {
  const screenerContext = buildScreenerContext(session.screener_answers)

  const sessionContext = `
CURRENT SESSION STATE:
- Turn: ${messageCount} of max ${14}
- Initial feeling: "${session.initial_feeling}"
- Automatic thought so far: "${session.automatic_thought ?? 'not yet identified'}"
- Intermediate belief candidate: "${session.intermediate_belief ?? 'not yet identified'}"
- Reveal triggered: ${session.reveal_triggered}
${messageCount > 9 && !session.reveal_triggered ? '\nNOTE: Session is running long — begin guiding gently toward the reveal.' : ''}
`.trim()

  return [STATIC_PERSONA, screenerContext, sessionContext].filter(Boolean).join('\n\n')
}

export function parseRevealToken(text: string): CoreBeliefRevealData | null {
  // Match the JSON object on the reveal token line (handles nested strings)
  const match = text.match(/\[CORE_BELIEF_REVEAL\](\{[\s\S]*?\})\n/)
  if (!match) {
    // Fallback: greedier match to end of line
    const fallback = text.match(/\[CORE_BELIEF_REVEAL\](\{.+\})/)
    if (!fallback) return null
    try { return JSON.parse(fallback[1]) as CoreBeliefRevealData } catch { return null }
  }
  try {
    return JSON.parse(match[1]) as CoreBeliefRevealData
  } catch {
    return null
  }
}

export function stripRevealToken(text: string): string {
  return text.replace(/\[CORE_BELIEF_REVEAL\]\{[\s\S]*?\}\n?/, '').trim()
}

export function buildMessages(messages: Message[]): Anthropic.MessageParam[] {
  return messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))
}
