---
type: skill
skill: new-project
system: Projects (Auto Builder)
trigger: "/newproject" or a new, separate piece of work that needs its own rules, sources or outputs (also when the user starts a project in a fresh Claude account)
schedule: none
inputs: project name and purpose from the user; the conversation so far if work already started
outputs: Projects/<Name>/ with CLAUDE.md, prefixed hot cache, index and log, raw/ and sessions/; registrations; a first handoff note if work already exists
updated: 2026-12-02
---
# Create a new project

## Goal
Give a new piece of work its own self-contained home without mixing it with anything else, and
make the setup automatic: the user gives a name and a purpose, the AI does all the filing.

## Steps
1. **Ask only what is missing:** the project name (the user may type or paste it) and, if the
   conversation does not already say, one line on what it is. Check `Projects/` that no folder
   has that name; if one does, stop and ask (it may be the existing project: use `/pickup`).
2. Pick a short prefix for its generic files (e.g. `legal-`, `aios-`, `klipr-`); check no vault
   file uses it (`ls`/`grep` across the vault). Do not ask the user for it.
3. Create `Projects/<Name>/` with:
   - `CLAUDE.md`: purpose, read order (this file → `wiki/<prefix>hot.md` → `wiki/<prefix>index.md`
     → last 5 entries of `wiki/<prefix>log.md`), layout, rules (no secrets, no invented facts,
     don't mix projects, plus any rule the user stated), operations, Git line (shape: see
     `Projects/Moonshot Media/CLAUDE.md`);
   - `raw/` (sources, immutable), `sessions/` (handoff notes, see [[msk-skill-session-handoff]]);
   - `wiki/<prefix>hot.md` (`type: hot-cache`, `updated`, `word_budget: 500`), `wiki/<prefix>index.md`
     (`type: index`, a Hubs line linking hot and log), `wiki/<prefix>log.md` (append-only).
4. Register it: a row in the projects table of [[msk-vault-map]] (section 6), a row in
   `Projects/CLAUDE.md`, a line under Projects in `wiki/brain-index.md`.
5. If it has its own git repo: add it to `.gitignore` and to the repo lists in `tools/msk-sync.ps1` and `tools/msk-setup-computer.ps1`; if it holds personal data: ignore that folder.
6. Append `## [YYYY-MM-DD] schema | New project: <Name>` to `wiki/brain-log.md` and to the new
   project's own log.
7. **If work already happened in this chat** (code, designs, decisions): run save mode of
   [[msk-skill-session-handoff]] for the new project, so the first handoff note holds it all.
   Files created outside the project folder are listed in the note; move them into the project
   only if the user agrees.
8. Refresh the hot cache ([[msk-skill-hot-cache]]); commit ([[msk-skill-git-sync]]).
9. **From here on, all work for this project goes inside `Projects/<Name>/`** and follows its
   `CLAUDE.md`. Tell the user the project is ready and that `/handoff <Name>` saves later sessions.

## Rules
- Every new file name unique vault-wide.
- Never edit another project while doing this.
- Never invent facts about the project; unknowns stay as [BRACKETS].
- No secrets in any file.

## Done when
- Lint passes; the project appears in the vault map table, `Projects/CLAUDE.md`, brain-index and hot cache.
- The folder has `CLAUDE.md`, `raw/`, `sessions/` and the three prefixed wiki files; the commit exists.
