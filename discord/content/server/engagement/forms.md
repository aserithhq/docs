---
description: "Build multi-page Discord surveys, RSVPs, feedback forms, and staff applications with review queues and shareable public links."
---

# Forms & Staff Applications

Build multi-page surveys, RSVPs, anonymous member feedback, public links, and staff applications in **Dashboard → Forms** (`/dashboard/<id>/forms`), controlled by the **Forms** [permission](/docs/reference/permissions).

## Modes & Audiences

| Setting | Options |
|---|---|
| **Workflow Mode** | **Collect responses** (saved immediately with optional log embed, role grant, and reward) · **Review & approve** (enters pending queue with Discord Accept/Deny buttons, optional role/reward, and applicant DM) |
| **Audience** | **Server members** (verifies membership and gates) · **Server members (anonymous)** (enforces membership, gates, cooldowns, and one-time rewards without saving submitter Discord IDs) · **Public link** (`/f/<id>`, protected by human verification and rate limits; cannot grant roles or economy rewards) |

## Delivery: Discord Pop-Up vs. Web Form (`/f/<id>`)

- **Auto Delivery:** Single-page forms with 1-5 short/paragraph text fields (labels up to 45 chars, no conditional branching) open right inside Discord as a native pop-up form.
- **Web Delivery:** Multi-page forms, conditional logic, public forms, or richer field types automatically open at `/f/<id>` (via a 15-minute single-use link for Discord member panels).

## Pages, Fields, Decor & AI Helper

- **Scale & Gates:** Up to **50 forms** per server, **10 pages**, **30 questions**, and **25 published panels** per form. Gate entries by required/blocked roles, minimum account age, minimum server days, cooldowns (up to 30 days), per-user cap (up to 100), total cap (up to 100,000), and open/close dates.
- **20 Field Types:** Short text, paragraph, single choice, multi choice, scale, rating, number, yes/no, date, time, color, URL, email, section headers, plus Discord-member-only pickers (users, channels, and roles).
- **Conditional Logic:** Show or hide questions and pages based on earlier answers (equals, does not equal, contains, greater than, or less than).
- **Decor Studio:** Customize accent colors, glass/gradient/solid backgrounds, banner presets or images, fonts, corner roundness, page width, and Discord panel color.
- **AI Form Helper:** Prompt Eiryn or click **"Decor my form"** inside the builder (admins only, uses your server's Form AI allowance in [Pricing and Limits](/docs/reference/pricing)). Always previews drafts before saving.
- **Responses & Triggers:** Inspect answer summaries, export safely to CSV or JSON, and trigger [Server Automation](/docs/server/engagement/automation) rules when a form is submitted, accepted, or denied.
