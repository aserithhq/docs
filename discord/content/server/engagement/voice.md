---
description: "Create temporary Join to Create Discord voice rooms with automatic naming, permissions, and cleanup when members leave."
---

# Managed Voice Channels

Let members spawn temporary voice rooms automatically by joining a "Join to Create" voice channel.

## Setup (Admins)

Configure in [`/configure`](/docs/reference/commands) (`voice`) or **Dashboard → Voice & Music → Voice Channels** (`/dashboard/<id>/voice-channels`), controlled by the **Voice** [module](/docs/reference/permissions):

- Select one or more **Join-to-Create** voice channels and their parent category.
- Set default bitrates, user limits, permissions, and channel/cooldown caps (see [Pricing and Limits](/docs/reference/pricing)).
- Empty temporary rooms are deleted automatically when the last member leaves.

## Room Owner Controls ([`/voice`](/docs/reference/commands))

Temporary room owners manage their room directly in Discord with [`/voice`](/docs/reference/commands):

| Section | Actions |
|---|---|
| **My Voice** (`myvoice`) | Rename room, set user limit, lock/unlock, ghost/hide, claim abandoned rooms, toggle 24/7 (plan-gated in [Pricing](/docs/reference/pricing)), kick members, and share **passkey join codes** (unguessable random codes; 5 failed tries in 10 minutes locks retries) |
| **Blacklist** (`voice-blacklist`) | Block specific users or roles from joining your room |
| **Sessions** (`voice-sessions`) | View and manage active temporary voice sessions |
