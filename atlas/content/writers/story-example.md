---
description: "Follow the complete Lantern at Redreach walkthrough to see how events, beliefs, and reveals fit together inside Atlas."
---

# Story Example: The Lantern at Redreach

This walkthrough shows how to model a short story in Atlas from scratch using a standalone fictional example.

## The premise

In the coastal town of **Redreach**, a supply ship wrecks on the rocks after the cliffside lighthouse goes dark. The harbor council blames a storm. **Tarin**, the night watchman, suspects sabotage. In Chapter 3, the reader learns that **Maren**, the lighthouse keeper, extinguished the lantern on purpose to let a smuggling boat slip past the patrol.

## How to build it in Atlas

:::steps
1. **Create the entities and relationships:**
   Open **Drafts & Review** (or use **+ Create**) and add your core records:
   - `Redreach Harbor` (Location)
   - `Maren` (Character)
   - `Tarin` (Character)
   - `The Glass Lantern` (Artifact)

   Link them with relationships, for example `Maren` -> `operates` -> `The Glass Lantern`.

2. **Record the ground-truth fact:**
   Create a `fact` record for what actually happened, marked as `objective`:
   > "Maren extinguished the Redreach lantern before midnight to hide a smuggling boat."

   Keep this as the single source of truth. Do not put rumors or character guesses inside this fact.

3. **Add character beliefs:**
   Create `belief` records for what each character thinks, linked to the fact or situation:
   - `Redreach Council` **believes** the storm broke the oil line.
   - `Tarin` **suspects** someone sabotaged the lantern.
   - `Maren` **knows** the lantern was shut off intentionally.

   Now you can check what any character knows at a glance without muddying canon.

4. **Order the historical events:**
   In **Timeline**, add the three `event` records using `relative` time (you do not need exact dates):
   - `Maren shuts off the lantern`
   - `The smuggling skiff enters the cove`
   - `The supply ship hits the rocks`

   Connect them with `precedes` and `causes` links so the history graph shows the real sequence.

5. **Write the story beats out of order:**
   Create a `story` called **Redreach** and add beats in the order the reader experiences them:
   - **Beat 1 (Present):** `@Tarin` inspects the wreckage at dawn and argues with the council.
   - **Beat 2 (Flashback):** Three days earlier, `@Maren` receives a coded letter at `@Redreach Harbor`.
   - **Beat 3 (Present):** `@Tarin` confronts `@Maren` at `@The Glass Lantern` and learns the truth.

   Rearranging beat ranks later changes the reading order without touching the historical timeline.

6. **Attach the revelation and spoiler scope:**
   On **Beat 3**, add a `revelation` record pointing to the ground-truth fact so Atlas tracks where the audience learns the twist. If collaborators or AI tools should not see the twist yet, set the confession fact and Beat 3 to `restricted` under a `ch3-twist` spoiler scope.

7. **Approve into Canon:**
   Toggle **Previewing** in the top bar to verify the graph, story beats, and timeline together. When everything lines up, submit the draft change set and approve it into **Canon**.
:::
