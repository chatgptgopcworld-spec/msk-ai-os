---
description: Save this session (work, decisions, code state, next steps) into a vault project so any Claude account can continue it
argument-hint: [project name] [account label]
---
Run the **save** mode of the skill in `AIOS/skills/msk-skill-session-handoff.md`. Read that file
first and follow it step by step; it holds the whole procedure.

Arguments from the user: $ARGUMENTS

If no project name was given, or it matches no folder in `Projects/`, list the folders in
`Projects/` and ask the user for the project name (they may type or paste it). Do not guess.
If the user pasted an old chat, treat it as the source (`source: pasted chat`).
