# Lore Model & Nonlinear Storytelling

Atlas separates **what is canonically true** from **who believes it** and **when the audience learns it**:

- **Entities & Facts:** Entities store core identity (`title`, `slug`, `entity_type`, `summary`, `media`), while `fact` records hold atomic, queryable claims (`objective`, `design`, or `reported`).
- **Beliefs & Revelations:** `belief` tracks what a character knows, believes, suspects, denies, or has forgotten. `revelation` tracks the exact story `beat` where the audience learns or is misdirected about a fact.
- **Chronology vs. Story Order:** Historical `event` records use `unknown`, `relative`, `exact`, or `interval` time and `precedes`/`causes` links. Story `beat` `rank` is presentation order only, so flashbacks and nonlinear narratives work naturally.
