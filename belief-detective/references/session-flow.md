# InnerArrow Session Flow Reference

## End-to-End Flow

```
User lands on /session
  → Types initial feeling in SessionStarter
  → POST /api/session (creates session row, checks freemium gate)
  → Redirected to /session/[sessionId]
  → ChatInterface auto-sends the initial feeling as first message
  → POST /api/chat (streams Claude's response)
  → User reads response, types reply
  → ... (8–12 turns)
  → Claude emits [CORE_BELIEF_REVEAL]{...} token
  → Server strips token, saves belief data, sends REVEAL_COMPLETE signal
  → ChatInterface detects reveal, renders CoreBeliefReveal card
  → User saves journal or starts new session
```

## State Machine

```
Session.status:
  'active'    → Session is in progress
  'completed' → Reveal triggered, belief found
  'abandoned' → User left mid-session (future: auto-detect via timeout)

Session.reveal_triggered:
  false → Show input area, continue conversation
  true  → Hide input area, show CoreBeliefReveal card
```

## Example Session Transcript

**Initial feeling**: "I feel really anxious about a presentation I have to give next week."

---

**Claude (turn 1):**
> That sounds like a lot of weight to carry. When you imagine the presentation, what are you most afraid might happen?

**User:**
> I'm scared I'll stumble over my words and everyone will see I don't really know what I'm talking about.

**Claude (turn 2):**
> That fear of stumbling — if it did happen, and people did see that, what would that mean to you?

**User:**
> It would mean I'm not as competent as they think. Like I've been faking it this whole time.

**Claude (turn 3):**
> There's something about "faking it" that feels really significant. If you were exposed as less competent than people expect — what would that say about you, underneath?

**User:**
> That I'm a fraud. That I don't actually deserve to be in the room.

**Claude (turn 4):**
> I notice how much pain is in that. When you say you don't deserve to be in the room — does that feel like a thought you have just about work, or does it show up in other areas of life too?

**User:**
> Honestly, it's everywhere. I always feel like I'm waiting to be found out.

**Claude (turn 5):**
> It sounds like a part of you carries a belief that who you really are isn't good enough — that you have to perform to earn your place. Does that feel close to something real?

**User:**
> Yeah. That's exactly it. I've felt like that since I was a kid.

**Claude (turn 6 — confirming):**
> So underneath the anxiety about the presentation, there's something deeper: a belief that you are fundamentally not enough — and that once people see the real you, they'll reject you. Am I hearing that right?

**User:**
> Yes. That's it exactly.

**Claude (turn 7 — reveal):**
```
[CORE_BELIEF_REVEAL]{"belief_category":"Worthlessness","belief_statement":"I am not good enough — the real me is not enough","confidence":0.91}

I want to gently name what I've been hearing throughout our conversation.

There's a core belief you've been carrying — that you are fundamentally not enough. That the "real you" is somehow defective, and that if people truly saw you, they would find you lacking or reject you.

This belief didn't come from nowhere. Beliefs like this often form when we're young, in environments where love or approval felt conditional — where we learned that we had to perform, achieve, or be perfect to be safe or accepted. It became a way to protect yourself.

The painful thing about this belief is how invisible it's become — it just feels like truth. But it isn't truth. It's a learned pattern. And learned patterns can be unlearned.

One question to sit with: In moments when you felt most like yourself — really, truly yourself — what was present that felt different from this belief?
```

---

## Reveal Token Format

The reveal token is a machine-readable signal embedded in Claude's response:

```
[CORE_BELIEF_REVEAL]{"belief_category":"Worthlessness","belief_statement":"I am not good enough","confidence":0.91}
```

- The server parses this and updates `sessions.core_belief_*` fields
- The token + JSON is stripped before display to the user
- A `[REVEAL_COMPLETE]{...}` signal is appended to the stream for the frontend to detect
- The frontend transitions to `CoreBeliefReveal` component on detection

## Supabase RPC Note

The `increment_user_sessions` RPC called in `/api/session/route.ts` must be created in Supabase:

```sql
CREATE OR REPLACE FUNCTION increment_user_sessions(user_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE users
  SET sessions_this_month = sessions_this_month + 1
  WHERE id = user_id;
END;
$$;
```

Add this to the migration file or run it manually in the Supabase SQL editor.
