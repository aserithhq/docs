---
description: "Export, import, and roll back Aserith server settings with revision history and backup files from Dashboard Plan & Backup."
---

# Settings Backup & Revisions

Back up, transfer, and roll back server settings from **Dashboard → Plan & Backup** (`/dashboard/<id>/insights`).

## Export & Import Settings

- **Export:** Downloads your server's settings as a backup file (`aserith-settings-<id>.json`). Only sections you have permission to view are included, and every export is recorded in the audit log.
- **Import:** Paste a backup file to **preview changes first** (nothing is modified during the preview), check what will change, and then apply the sections you have permission to edit.

## Revision History, Drafts & Rollback

Supported [modules](/docs/reference/permissions) keep an automatic revision history:

- **Drafts:** Save work-in-progress changes without affecting your live server, or discard them anytime.
- **Publish:** Push a draft live with an optional note for your staff audit log.
- **Compare & Rollback:** Compare any two past versions (up to **50** recent revisions) and restore an earlier version in one click.
