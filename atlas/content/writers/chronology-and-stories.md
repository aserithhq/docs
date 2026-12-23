---
description: "Model partial-order world history separately from story beat order in Atlas to keep complex timelines and flashbacks consistent."
---

# Chronology & Stories

Stories rarely happen in strict chronological order. Atlas separates **when an event happened in history** from **when a beat appears in a story**.

## Historical chronology (Events)

World events live on a partial-order timeline. Because writers often do not know exact dates early on, Atlas does not force you to invent calendar dates just to order two events:

- **Time precision:** Events can use `unknown`, `relative`, `exact`, or `interval` time.
- **Ordering links:** Use `precedes` and `causes` links between events to build a directed timeline graph without needing exact timestamps.
- **Continuities:** If you have parallel timelines or "What-If" branches, you can switch continuities from the top bar.

## Story presentation order (Stories & Beats)

A `story` holds ordered `beat` records. Each beat has a `rank` that controls reading order only:

- Beat 1 can take place in the present.
- Beat 2 can be a flashback to 20 years earlier.
- Beat 3 can jump back to the present.

Because beat order is decoupled from event order, rearranging chapters or adding flashbacks never breaks your world's historical timeline.

## Writing beats with `@mentions`

Inside the beat script editor, type `@` to link directly to entities, events, or facts. This keeps character and location names consistent and lets you jump straight to the referenced record from the script.

:::tip
See [Story Example: The Lantern at Redreach](/docs/writers/story-example) for a worked example of linking events, flashbacks, and `@mentions` together.
:::
