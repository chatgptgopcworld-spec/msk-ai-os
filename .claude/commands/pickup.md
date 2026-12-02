---
description: Continue a vault project from its latest session handoff (use after switching Claude account or computer)
argument-hint: [project name]
---
Run the **pickup** mode of the skill in `AIOS/skills/msk-skill-session-handoff.md`. Read that file
first and follow it step by step; it holds the whole procedure.

Arguments from the user: $ARGUMENTS

If no project name was given, or it matches no folder in `Projects/`, list the folders in
`Projects/` with their newest handoff date and ask the user which one. Do not guess.
