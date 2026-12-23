---
description: "Configure 3-level role-based access control (RBAC) across every Aserith dashboard module to delegate moderation and setup safely."
---

# Dashboard Permissions (RBAC)

Control who can view or modify each part of Aserith in **Dashboard → Permissions** (`/dashboard/<id>/permissions`).

## 3-Level Access

| Level | What it allows |
|---|---|
| **None** | Hidden from navigation; blocks access to the module's dashboard pages and Discord panel sections |
| **Read** | Browsable view of settings, lists, tabs, and Discord panels; all inputs and action buttons are disabled |
| **Write** | Full configuration and action permissions inside that module |

- **Full Access by Default:** Server owners, `Administrator`, and `Manage Server` always have full `Write` access to every module.
- **Delegable Modules:** Most [modules](/docs/reference/permissions) can be delegated to specific **roles** or **individual members**.
- **Manage Server Only:** Sensitive modules (**Permissions**, **Audit log**, **Plan**, and **[Snapshots](/docs/server/moderation/snapshots)**) can never be delegated.
- **Discord Panel Parity:** Discord panels (`/configure`, `/mod`, `/music`, `/automate`, `/economy`, `/giveaway`, `/voice`, `/record`) enforce the exact same `Read` and `Write` grants.

See [Permissions Reference](/docs/reference/permissions) for the live list of modules, dashboard pages, and commands.

## Diagnostic Tools

- **My Access:** Inspect your own effective `Write`, `Read`, or `None` level for every module.
- **View As:** Preview exactly which modules, pages, and cards a specific role sees before saving changes.
- **Why Can't I?:** Pick any module to see a step-by-step trace of why access was granted or denied.
