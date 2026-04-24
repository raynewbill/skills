---
name: belief-detective
description: Full-stack CBT belief-tracing web app (InnerArrow). Use this skill when a developer wants to build, extend, or debug InnerArrow — a guided self-reflection tool that uses the CBT Downward Arrow Technique to trace user emotions to core beliefs. The app is built with Next.js 15, Anthropic Claude streaming, Supabase, Clerk auth, and Stripe monetization.
license: Apache-2.0
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
---

# InnerArrow — CBT Belief-Tracing Web App

InnerArrow is a full-stack web application that guides users through a compassionate "detective session" to identify the core belief driving their current emotional state. It uses the CBT Downward Arrow Technique:

**Feeling → Automatic Thought → Intermediate Belief → Core Belief**

## App Name & Branding
- **Product name**: InnerArrow
- **Tagline**: "Trace every feeling to its source"
- **Directory/skill name**: `belief-detective`

## Tech Stack
- **Framework**: Next.js 15 (App Router), TypeScript
- **Styling**: Tailwind CSS
- **AI**: Anthropic Claude `claude-sonnet-4-6` via streaming API
- **Auth**: Clerk.js v6
- **Database**: Supabase (PostgreSQL) with Row-Level Security
- **Payments**: Stripe (monthly subscription + one-time lifetime)

## Running Locally

```bash
cd app
cp .env.local.example .env.local
# Fill in all keys — see .env.local.example for required values
npm install
npm run dev
# Visit http://localhost:3000
```

## Key Files

| File | Purpose |
|---|---|
| `app/src/lib/anthropic.ts` | Claude client, system prompt builder, reveal token parser |
| `app/src/app/api/chat/route.ts` | Streaming chat endpoint with reveal detection + DB writes |
| `app/src/app/api/session/route.ts` | Session creation with freemium gate |
| `app/src/lib/usage.ts` | Freemium session limit logic |
| `app/supabase/migrations/001_initial_schema.sql` | Full DB schema + RLS policies |
| `app/src/components/session/ChatInterface.tsx` | Central session UI orchestrator |
| `app/src/components/session/CoreBeliefReveal.tsx` | Final belief reveal card |
| `references/cbt-framework.md` | CBT methodology and session flow reference |

## Monetization

| Tier | Price | Limit |
|---|---|---|
| Free | $0 | 3 sessions/month |
| Premium | $9.99/month | Unlimited + belief patterns |
| Lifetime | $49.99 | Everything, forever |

## Development Tips

### Test the streaming chat locally
```bash
# After npm run dev, use curl or Postman with a valid session cookie
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"<uuid>","userMessage":"I feel anxious about my meeting"}'
```

### Test Stripe webhooks locally
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Reset a test user's session count
Run in Supabase SQL editor:
```sql
UPDATE users SET sessions_this_month = 0 WHERE clerk_user_id = '<your-clerk-id>';
```

### Modify the Claude persona
Edit `app/src/lib/anthropic.ts` → `STATIC_PERSONA` constant.
The session context is injected separately via `buildSystemPrompt()`.

## Required Environment Variables
See `app/.env.local.example` for the full list. You need:
- Clerk publishable + secret keys
- Supabase URL + anon key + service role key
- Anthropic API key
- Stripe publishable + secret + webhook secret + price IDs
