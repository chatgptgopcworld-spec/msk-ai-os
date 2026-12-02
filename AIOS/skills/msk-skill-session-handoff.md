---
type: skill
skill: session-handoff
system: Sync
trigger: "/handoff" (save this session into a project) or "/pickup" (continue a project from its last handoff); also when the user says quota is ending, is switching Claude account, or pastes an old chat to import
schedule: none
inputs: the current conversation (or a chat the user pastes); the project folder; git state of the repos touched
outputs: Projects/<Name>/sessions/<date>-<time>-<prefix>-handoff-<slug>.md; a project log entry; the project hot cache's open thread
updated: 2026-12-02
---
# Session handoff: save a session into a project, and pick it up later from any account

## Goal
Work done in one Claude account or chat must live in the vault (and GitHub), not in the chat, so
any other account, computer or AI can continue it. Chat history is per account; the vault is not.

Two modes: **save** (`/handoff`) and **pickup** (`/pickup`). Commands live in `.claude/commands/`
and only point here (vault map, section 2, rule 6).

## Save mode (`/handoff [project name] [account label]`)
1. **Find the project.** Take the name from the command arguments. If it is missing or does not
   match a folder in `Projects/`, list the project folders (numbered) and ask the user to type
   or paste the name or number. Never guess. "None / general" means the main wiki: log it in
   `wiki/brain-log.md` and, if worth keeping, file an answer ([[msk-skill-file-answer]]). If the
   session touched several projects, write one note per project, each with only its own facts.
2. **Read the project's rules first:** its `CLAUDE.md`, its hot cache and the last 5 log entries.
   They give the page prefix (e.g. `klipr-hot` → `klipr`; no prefix → slug of the folder name),
   the log file name and any project rule that changes what may be saved (versioned files,
   private folders, "no binaries"). The project's rules override this skill.
3. **Collect from the conversation** (and from the pasted text, if the user pasted an old chat;
   then set `source: pasted chat`). Be complete and concrete:
   - what the user asked for, in their words where it matters;
   - decisions made and the reason, including options rejected;
   - what was done: every file created or changed (full path, vault-relative or `%USERPROFILE%\...`
     for files outside the vault), commands that mattered, URLs (public ones only);
   - what was verified and how; what failed or is still broken;
   - exact state of the code: for each git repo touched, run `git status --short`,
     `git branch --show-current` and `git log --oneline -5`, and record branch, last commit and any
     uncommitted files;
   - open questions for the user; **next steps in order**, the first one precise enough to start from;
   - preferences or corrections the user gave that a new account must know.
   If the context was compacted or part of the chat is not visible to you, say so in the note
   (`coverage: partial`) and name what is missing. Never invent; unknowns stay as [BRACKETS].
4. **Write the note** to `Projects/<Name>/sessions/YYYY-MM-DD-HHMM-<prefix>-handoff-<slug>.md`
   (create `sessions/` if needed; file names are unique vault-wide, hence the prefix):
   ```markdown
   ---
   type: session-handoff
   project: <Project Name>
   date: YYYY-MM-DD
   account: <label the user gave, or omitted>   # a nickname like acc2, never an email
   source: claude-code session | pasted chat
   coverage: full | partial
   status: open | done
   ---
   # <one-line title of the session>
   ## Where we stopped
   ## Next steps (in order)
   ## What was asked
   ## Decisions (and why)
   ## What was done (files, commands, results)
   ## Code state (repo, branch, last commit, uncommitted files)
   ## Open questions
   ## Notes for the next account
   ```
5. **Update the project's own pages** (never another project's):
   - append to its log: `## [YYYY-MM-DD] session | <title>` with 1-3 bullets and a link to the note;
   - in its hot cache, rewrite the open-thread / next-step line and add one dated "Recently
     changed" line ([[msk-skill-hot-cache]]); do not touch the main `wiki/hot.md`.
6. **Commit** in the repo that owns the project folder, adding only the files from this step
   ([[msk-skill-git-sync]]): message `session: <project> handoff <date>`. Code repos outside the
   vault are committed by the normal work, not by this skill. In a cloud session push to the
   session's branch; on Windows the user runs `MSK-SYNC-PUSH.cmd`.
7. **Report in Hinglish:** the note's path, the first next step, anything marked partial, and the
   exact line to type in the next account: `/pickup <project name>`.

## Pickup mode (`/pickup [project name]`)
1. Pull first if the user is on another computer ([[msk-skill-git-sync]]). Resolve the project as in
   save step 1; when listing, show each project's newest handoff date.
2. Read, in order: the project's `CLAUDE.md` → hot cache → last 5 log entries → the newest 1-3
   notes in `sessions/` (file names sort by date). Older notes only if the user asks.
3. Check drift: for each repo the newest note names, compare its `Code state` with the real
   `git status` / `git log` and say what changed since, or what is uncommitted.
4. Report in Hinglish, short: where we stopped, next steps, open questions, drift. Ask whether to
   start at step 1 (or the step the user names), then continue the work under the project's rules.
5. If `sessions/` is empty, say so and fall back to the log and hot cache.

## Rules
- **No secrets, ever.** No passwords, API keys, tokens, 2FA codes, banking details, in the note
  or the log. Replace with `[secret, kept by the user]`. Same for personal data from private
  folders (`cases/`, `private/`).
- Project work stays in its own project; never copy one project's data into another's note.
- `raw/` is not touched. The note is a summary the AI writes; mark it as such (`type: session-handoff`).
- The full transcript (`~/.claude/projects/.../*.jsonl`) is **not** copied into the vault by default:
  it holds whatever was pasted in chat, secrets included. Only if the user asks, copy it to
  `Projects/<Name>/sessions/transcripts/` and make sure that path is in the repo's `.gitignore`
  first (main repo already ignores `Projects/*/sessions/transcripts/`).
- Save early: the quota can end without warning, so run `/handoff` after each big chunk, not only at the end.

## Done when
- The note exists, has every heading, and its first next step could be started cold.
- The project log and hot cache point to it; the commit exists in the right repo.
- No secret appears in the note (re-read it once before committing).
- In pickup mode: the user has seen the summary and agreed on the starting step.
