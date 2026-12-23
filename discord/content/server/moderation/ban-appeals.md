---
description: "Give banned members a web appeal form and let moderators review, comment on, and resolve appeals inside Dashboard Ban Appeals."
---

# Ban Appeals

Let banned members submit an appeal on the web while staff review and resolve requests in **Dashboard → Ban Appeals** (`/dashboard/<id>/appeals`). Ban Appeals start **off by default**.

## Setting Up Appeals

Configure in **Dashboard → Ban Appeals** (`/dashboard/<id>/appeals`):

- **Enable & Share Link:** Turn appeals on and copy your server's public appeal URL (`/appeal/<id>`) to share in ban notices or rules.
- **Custom Questions:** Add up to **5 custom questions** (up to 200 characters each) alongside the member's main appeal message.
- **Notification Channel:** Optionally pick a Discord channel where new appeal notifications are posted for staff.

## How Banned Members Appeal

1. The member opens `/appeal/<id>` and signs in with Discord.
2. Aserith checks that appeals are enabled and that the account is currently banned in that server. If the user is not banned, appeals are off, or the server is unknown, the page shows the exact same neutral not-found response so ban status and server settings are never leaked.
3. The member submits their appeal message and answers to any configured questions.

### Limits & Cooldowns

- **One Open Appeal:** A member can have only **1 open appeal** per server at a time.
- **7-Day Wait After Denial:** If an appeal is denied, the member must wait **7 days** before submitting another.
- **Rate Limits:** Repeated failed attempts are rate-limited automatically.

## Staff Review & Safe Auto-Unban

Review open and resolved appeals in **Dashboard → Ban Appeals** (`/dashboard/<id>/appeals`):

- **Accept:** Aserith **unbans the member in Discord first**, then marks the appeal **Accepted** with your optional note. If the Discord unban fails (for example, missing `Ban Members` permission), the appeal stays **Open** so nothing falls out of sync.
- **Deny:** Marks the appeal **Denied** with an optional note and starts the 7-day re-appeal wait.
- **Permissions & Auditing:** Managed via the delegable **Ban appeals** [dashboard module](/docs/reference/permissions). Aserith needs `Ban Members` in Discord to check bans and unban accepted members. Every settings change and appeal decision is recorded in the audit log.
