---
description: "Add role, level, account age, and activity entry requirements to keep Discord giveaways fair and eligible members rewarded."
---

# Entry Requirements

Gate giveaway entries so only eligible members can join. Configure requirements when creating or editing a giveaway in [`/giveaway`](/docs/reference/commands) or `/dashboard/<id>/giveaway`.

## Supported Requirements

| Requirement | How it works |
|---|---|
| **Required Role(s)** | Entrant must hold the configured role(s) |
| **Message in Channel** | Entrant must send at least one message in the chosen channel |
| **Keyword in Message** | Entrant's message must include the configured keyword |
| **Thread Join** | Entrant must join the specified thread |
| **Voice Channel Join** | Entrant must be connected to a voice channel |

If a member does not meet every active requirement, Aserith tells them exactly which requirement is missing when they attempt to enter.
