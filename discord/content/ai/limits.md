---
description: "Monitor server and personal AI usage meters, remaining allowances, reset schedules, and fair-use rules in the Aserith dashboard."
---

# Usage Limits & Fair Use

Open your server’s dashboard and choose **AI Settings → Usage** to see server AI usage meters, remaining allowance, reset times, and recent requests. You can also view usage in **Chat Settings → Usage**.

For all current numbers, tiers, and thresholds, see [Pricing and Limits](/docs/reference/pricing).

## Plan Allowances

- **Per-Person Allowance:** AI usage is measured in credits across rolling **5-hour** and **7-day** windows, with separate pools for **General AI** (chat, message actions, drafts, setup, and Knowledge Q&A) and the **Docs Assistant**. Failed turns and retries are refunded automatically.
- **Per-Server Pools:** Each server has three separate 5-hour and daily pools: **General** (Form Studio), **Support AI** (Support Desk ticket replies, with optional per-member limits), and **Background AI** (music autoplay and scheduled analytics digests). Member questions in `/ask-server` use the member's own General AI allowance.
- **One Request Per Chat & Auto-Refund:** A chat runs one request at a time, and requests that fail unexpectedly are refunded automatically.

:::details How AI credits are calculated

Each model call counts uncached input tokens, discounted cached input tokens, and output tokens (default launch rates: 100 credits per million uncached input tokens, 10 per million cached input tokens, and 300 per million output tokens). Current plan budgets and limits are always shown live on [Pricing and Limits](/docs/reference/pricing).

:::

## Misuse Pauses

Eiryn refuses harmful, illegal, harassing, private-data, or rule-override requests (including prompt injections in chat or `/ask-server`). Refusals accrue points over 24 hours, triggering a warning and then a temporary pause (thresholds in [Pricing and Limits](/docs/reference/pricing#misuse-pauses)). Asking *about* another user's hostile message never penalizes the asker.

## Guest Caps & Docs Assistant Quota

- **Guests:** Guest chat and guest Docs Assistant use separate session, IP, and global credit budgets sized to roughly 3 to 5 typical turns (see [Pricing and Limits](/docs/reference/pricing#guests-not-signed-in)).
- **Docs Assistant (`/docs`):** Has separate usage from General AI. Signed-in users use the Docs credit pool; guests use the guest Docs credit pool. Documentation questions do not use General AI credits.

## AI Studio (`/me/studio`)

Signed-in users can view a history of their own AI requests (time, feature, model, usage, duration, and status) at `/me/studio`. Prompts and answers are never stored there.
