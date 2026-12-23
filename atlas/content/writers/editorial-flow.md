---
description: "Review every canon update safely through Atlas draft change sets, revision history, and explicit approval workflows."
---

# Editorial Flow

In Atlas, approved canon is never overwritten directly. Every change goes through a **draft change set** first.

## Why drafts are required

When a world grows past a few dozen pages, a casual edit to one character or event can silently contradict three chapters and two timelines. Requiring a change set means:

- You can group related edits together (for example, adding a character, their faction link, and their intro beat in one batch).
- Reviewers can inspect the diff before it becomes canon.
- Revisions stay immutable, so you always have an audit trail and can trace when a rule changed.

## Lifecycle of a change

1. **Draft:** You create or edit records inside an open draft folder. Drafts stay isolated from **Canon Only** views.
2. **Preview:** Toggle **Previewing** in the top bar to see how your unapproved draft changes look across the graph, encyclopedia, and timeline without affecting anyone else.
3. **Submitted:** Send the change set for review when it is ready.
4. **Approved:** A workspace `owner` (or a `reviewer` with approval permission) approves the change set atomically. The workspace sequence number increments and the new revisions become canon.
5. **Rejected / Superseded / Withdrawn:** If an idea is dropped or replaced, it is marked accordingly instead of disappearing without a trace.

:::info
AI assistants connected through [MCP](/docs/system/mcp-oauth) follow the same rule. They can stage and submit drafts, but only a human reviewer can approve changes into canon.
:::
