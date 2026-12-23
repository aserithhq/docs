---
description: "Learn how Aserith user-owned subscriptions work, how to share premium perks to servers, and where to inspect plan limits."
---

# Plans & Limits

Aserith uses a **user-owned premium model**: your subscription belongs to your Discord account and can be shared to servers you choose via [`/account`](/docs/reference/commands) (`premium`) or `/me/subscription`.

See [Pricing and Limits](/docs/reference/pricing) for live tiers, prices, and exact caps.

## Subscribing

Premium is a monthly PayPal subscription that renews automatically. Subscribe from `/premium`, the home page pricing, or `/me/subscription`.

| You want to            | What happens                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Upgrade**            | Pay only the prorated price difference for the remainder of the month. Your new tier starts immediately, and the new full price applies on your next renewal. |
| **Downgrade**          | Nothing is charged now. You keep your current tier until the paid month ends, then switch automatically.                                          |
| **Undo a downgrade**   | Select your current tier again before the billing month ends.                                                                                     |
| **Cancel**             | Click **Cancel auto-renew** on `/me/subscription`. PayPal stops billing you, and you keep premium until the paid month ends.                      |
| **Turn on auto-renew** | Enable auto-renew on a month-by-month plan; the first renewal charge happens when your current period ends.                                       |

- **Failed payment:** Premium stays active for a short grace window while PayPal retries, and Aserith sends you a Discord DM.
- **Refund:** Premium immediately ends when a payment is refunded.
- **Price lock:** Your subscription price stays locked until you change plans.

## Free Trials & Gifts

- **Free trial:** When trials are available, start one directly from the plan dialog without PayPal or a card. Only one trial period is possible per Discord account, and to prevent abuse, brand-new accounts cannot start a free trial.
- **Gift:** Free premium granted for a set duration with no payment required.
- Subscribing during an active free trial or gift charges nothing until that period ends.

## Server Sponsorships & Share Links

Subscribers can sponsor servers using their plan's server share slots:

- **Manage Sponsorships (`/me/subscription`):** Lists your servers where Aserith is installed along with each server's sponsorship and active tier status.
- **Per-Server Sponsorship Page (`/me/subscription/server/<id>`):** Enable or revoke your sponsorship for a server from one page, and return straight to the dashboard page you came from. Claims are serialized per subscriber so simultaneous clicks never exceed your slot cap.
- **Shareable Invitation Links:** Copy a share link for any server so another subscriber can open `/me/subscription/server/<id>` and sponsor that server using their own plan.
- **Private Sponsor Identity:** The server overview displays the active Aserith plan name (`Free`, `Basic`, `Master`, `Aristocrat`, `Luminary`) without exposing the sponsoring user's Discord ID to server members.
- **What Follows Which Plan:** Server limits (e.g. counters, voice rooms, role menus, shop items, analytics retention, and more) follow the plan shared to the server. Your personal AI allowance follows your own plan, while background server AI features (e.g. AI music autoplay and scheduled digest summaries) use the server's allowance (see [Usage Limits & Fair Use](/docs/ai/limits)).

Prices, tiers, and every limit are listed in [Pricing and Limits](/docs/reference/pricing).

## Server Media Storage & Downgrades

Servers get an uploaded-image storage allowance based on their active plan (10 MB Free, 15 MB Basic, 20 MB Master, 30 MB Aristocrat, 50 MB Luminary by default; saved external `https://` links use 0 MB).

- **Free trials:** Servers sponsored by a free trial keep the **Free** tier storage cap so trials cannot be used to stockpile permanent file hosting.
- **When a server downgrades:** Existing uploaded images continue to work, and new uploads are paused while usage is above the current tier limit.
- **1-month auto-prune:** If a server stays over its storage limit for **30 days** without re-subscribing, upgrading, or deleting old uploads, Aserith automatically removes the oldest uploaded files until the server is back within its limit. Saved external links are never pruned.
