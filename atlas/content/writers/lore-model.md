---
description: "Understand the 9 Atlas record kinds that separate objective canon facts, character beliefs, and audience revelations."
---

# Lore Model

Atlas splits worldbuilding into 9 record kinds. The goal is to separate **what is true in the world**, **who thinks it is true**, and **when the audience learns it**.

## The 9 record kinds

| Record | What it stores | Example |
|---|---|---|
| `entity` | Core identity (`title`, `slug`, `type`, `summary`, `media`) | A character, city, faction, or artifact |
| `fact` | An atomic claim (`objective`, `design`, or `reported`) | "The northern gate was sealed in year 40" |
| `relationship` | A typed link between two entities | `Aevra` contains `Nomi` |
| `event` | Something that happened in world history | "Fall of the Outer Ring" |
| `story` | A narrative container (chapter, arc, script) | "Chapter 1: Cold Arrival" |
| `beat` | A single scene or beat inside a story | Beat 3: flashback to the harbor |
| `question` | An open mystery or unresolved plot thread | "Who broke the third lens?" |
| `belief` | What a character knows, suspects, or denies | Character A believes the gate fell to pirates |
| `revelation` | The story beat where the audience learns a fact | Beat 12 reveals the gate was sealed from inside |

## Why facts, beliefs, and revelations are separate

In many stories, a character is wrong, or the reader is intentionally misled for three chapters before a reveal. If you only store a single description on a character page, you end up mixing objective canon with unreliable narration.

Separating them gives you three clean layers:

- **Fact:** The ground truth of the world.
- **Belief:** A character's view of that fact (knows, believes, suspects, denies, or forgot).
- **Revelation:** The exact beat where the audience learns or is misdirected about it.

## Authority levels

Every record also carries an authority level so writers can tell finished canon apart from early ideas:

- `canon`: Locked story truth. This is the default view across Atlas.
- `design_reference`: Supporting world rules, tone notes, or visual guides.
- `working_direction`: Current team direction that is not locked yet.
- `proposal`: An idea being explored.
- `undefined`: Unclassified note.

:::tip
You can switch between **Canon Only** and **Canon + Working** in the top bar of any workspace to hide or show non-canon notes while writing.
:::
