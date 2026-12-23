---
description: "Set up automatic join autoroles and interactive self-assignable Discord role menus from /configure or Dashboard Roles & Menus."
---

# Autoroles & Role Menus

Manage automatic join roles and self-assignable role menus in [`/configure`](/docs/reference/commands) (`roles`, `joinroles`) or **Dashboard → Onboarding & XP → Roles & Menus** (`/dashboard/<id>/roles`).

![Role menus and auto-roles](/images/feature_roles_and_menu.webm)

## Autoroles (Roles on Join)

- Automatically assign one or more roles as soon as a new member joins the server.
- Role count caps follow your server's plan (see [Pricing and Limits](/docs/reference/pricing)).

## Self-Role Menus

- **Reaction & Button Menus:** Build reaction or interactive button role menus, publish them to any text channel, edit live menus in place, or repair missing messages.
- **Allow / Block Lists:** Restrict which roles are permitted to pick roles from a menu (subject to [plan limits](/docs/reference/pricing)).
- **Hierarchy Safety Checks:** Aserith validates every role upfront and flags any role that is `@everyone`, bot-managed, positioned above Aserith's highest role, or blocked by a missing `Manage Roles` permission.
