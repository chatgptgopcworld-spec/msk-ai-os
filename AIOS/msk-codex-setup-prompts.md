---
type: schema
role: codex-prompts
created: 2026-11-01
updated: 2026-11-01
---
# Codex prompts: setup (once) and standing instructions (every chat)

Copy-paste material for OpenAI Codex (ChatGPT desktop). Background and rules: [[msk-codex-llm-wiki]].

**Before you start:** in Codex, open the folder `Documents\ICS-AIOS` as the workspace/project, so it can
read and write the vault. Use a mid-tier model with low reasoning.

---

## PROMPT 1: one-time setup (paste this into Codex once)

```
You are setting up my Codex workflow inside my existing LLM-wiki vault, which I call ICS-AIOS. The workspace is
the vault root (the folder Documents\ICS-AIOS in my Windows profile). The OS and the folder are both
named ICS-AIOS, so use "ICS-AIOS" in any text you write. If the vault came from an older copy that
still says "MSK AI OS" or Documents\MSK AI OS in its files, tell me where and fix those mentions to
ICS-AIOS (paths relative to the vault root, no hard-coded username), changing nothing else. Do the steps in order, change only what
is listed, and report at the end. Never hard-code a Windows username in any file.

0. CHECK
   - Confirm the vault root contains AIOS/, wiki/, raw/, Projects/, AGENTS.md. If it is not the
     workspace, stop and tell me; do not create a second vault.

1. READ (in this order, do not edit yet)
   AIOS/msk-me.md -> AIOS/msk-vault-map.md -> AIOS/msk-skill-map.md -> AIOS/msk-codex-llm-wiki.md
   -> AIOS/msk-codex-setup-prompts.md -> wiki/hot.md -> wiki/brain-index.md -> last 5 entries of
   wiki/brain-log.md (grep "^## \[" wiki/brain-log.md | tail -5).
   Rules that never bend: raw/ is immutable (the only allowed change is moving a file out of
   raw/inbox/ during ingest); read context from wiki/, not raw/; projects never mix; no secrets
   (API keys, passwords, banking, 2FA) ever written into the vault; truth first, unknowns stay in
   [BRACKETS]; every new file name unique vault-wide; rules live in one place, link do not copy.

2. CREATE
   a. Folder raw/inbox/codex/ (add a .gitkeep so it is tracked).
   b. Skill file AIOS/skills/msk-skill-codex-capture.md (use the frontmatter of the existing skill
      files and Projects/AI OS Blueprint/kit/aios-kit-skill-template.md). It must describe the
      "Capture" operation from AIOS/msk-codex-llm-wiki.md step by step, with a "Done when" line:
      source page written, touched pages updated, log appended, index updated, hot cache rewritten,
      no secrets filed.
   c. Skill file AIOS/skills/msk-skill-codex-image-batch.md: an image-batch procedure that reads
      prompts from a prompts.md queue, generates one image per prompt at the quality I specify
      (default low; "final" only when I say so), saves each file with an ordered name into the
      project's deliverables/ folder, ticks each finished prompt in prompts.md so a stopped run
      resumes without redoing anything, replies with the file name only, and stops after the batch
      size I give (default 10) so I can open a new chat. Leave the style/size/naming rules as
      [BRACKETS] to be filled from my existing project instructions (step 4).
   d. Wiki pages (frontmatter per the vault map, status stub/active):
      - wiki/topics/codex-hub.md: hub for everything I do in Codex; links the pages below.
      - wiki/concepts/codex-usage-saving.md: the usage-saving rules from
        AIOS/msk-codex-llm-wiki.md ("keep usage low").
      - wiki/concepts/codex-image-style.md: stub, rules to be filled in step 4.

3. REGISTER
   - AIOS/msk-skill-map.md: add the two new skills under "Wiki upkeep" (capture) and a new
     "Images" group (image-batch). Keep the file's existing table format.
   - AIOS/msk-vault-map.md: in the layout block add "raw/inbox/codex/  Codex chats, project
     instructions and screenshots waiting for capture". Change nothing else.
   - AGENTS.md: keep it a pointer only. If it does not already say so, add one line: Codex starts at
     AIOS/msk-me.md, then follows the vault map and skill map, and uses the Codex rules in
     AIOS/msk-codex-llm-wiki.md. No rules copied in.
   - wiki/brain-index.md: add the new pages (one line each: [[slug]] - summary (n sources, updated date)).
   - wiki/brain-log.md: append "## [today] schema | Codex workflow set up" with the pages created.
   - wiki/hot.md: rewrite in full (about 500 words, hard ceiling 600), following
     AIOS/skills/msk-skill-hot-cache.md. Add the Codex workflow under Active projects / Open threads.

4. IMPORT WHAT I ALREADY HAVE IN CODEX
   Ask me to paste (a) the instructions of my existing Codex/ChatGPT image project and (b) a short
   summary of the chats I want kept. Save each paste verbatim as a new file in raw/inbox/codex/
   named YYYY-MM-DD-<slug>.md (redact any secret first and tell me what you redacted), then run the
   vault's ingest procedure (AIOS/skills/msk-skill-ingest.md) on them. Fill the [BRACKETS] in the
   image-batch skill and codex-image-style from the pasted instructions only; invent nothing.

5. VERIFY
   - Run python tools/wiki_lint.py (if Python is missing, say so and skip). Fix only problems you
     caused.
   - Check that every new skill is listed in the skill map and every link resolves.
   - Run git status in the vault and commit with a clear message ("Codex workflow: capture + image
     batch skills, hub and usage-saving pages"). Do NOT push; I push from Windows.

6. REPORT in at most 10 lines: what was created or changed, lint result, commit hash, and what you
   still need from me.
```

---

## PROMPT 2: standing instructions (paste into the Codex project's Instructions, and keep a copy as AGENTS.md rules if Codex asks)

Keep this short on purpose: long instructions are paid for in every chat.

```
You work inside my LLM-wiki vault ICS-AIOS (the workspace). The wiki is my memory; chats are
disposable. Nothing important may live only in a chat.

START OF EVERY CHAT (keep it lean to save usage)
1. Read wiki/hot.md. Read AIOS/msk-me.md only if you need to know how I work. Read other files only
   when the task needs them: the matching skill in AIOS/skills/ (see AIOS/msk-skill-map.md), then
   wiki/brain-index.md and the pages it links to.
2. Context comes from wiki/, never raw/. If the wiki does not hold the answer, say so and offer to
   ingest or expand a page.

COMMANDS (my single-word commands; do the whole procedure, no questions unless blocked)
- "capture": follow AIOS/skills/msk-skill-codex-capture.md for this chat: save the chat/summary to
  raw/inbox/codex/YYYY-MM-DD-<slug>.md, write the source page src-YYYY-MM-DD-codex-<slug>, update
  touched topic/concept/entity pages, append to wiki/brain-log.md (## [date] capture | title),
  update wiki/brain-index.md, rewrite wiki/hot.md (about 500 words, never append). Then tell me in
  3-5 lines what was filed.
- "ingest": follow AIOS/skills/msk-skill-ingest.md for whatever is in raw/inbox/.
- "images N" or "images N final": follow AIOS/skills/msk-skill-codex-image-batch.md for the next N
  prompts in the project's prompts.md (default N=10, quality low; "final" = high quality).
- "lint": follow AIOS/skills/msk-skill-lint.md.
- "status": show hot.md's Open threads and the next unticked prompts, in under 10 lines.
- "answer saved": file the last answer under wiki/answers/ (AIOS/skills/msk-skill-file-answer.md).

AUTOMATIC
- After every image batch, tick the finished prompts in prompts.md and add one line to the batch
  log in the project folder. When 10-15 images are done, tell me to open a new chat (state is saved).
- When a chat has produced anything worth keeping and I have not said "capture", remind me once,
  in one line, before I close it.

RULES THAT NEVER BEND
- raw/ is immutable (only the move out of raw/inbox/ during ingest). Wiki pages are yours; every
  non-obvious claim cites a source page; contradictions go in a "## Contradictions" section, never
  silently overwritten.
- Never write API keys, passwords, banking details or 2FA codes anywhere in the vault. Redact pasted
  secrets before filing and tell me.
- Projects never mix. Change only what I asked. Never invent facts; unknowns stay in [BRACKETS].
- New files get unique vault-wide lowercase-hyphen names; use [[links]]; frontmatter on every wiki page.
- Commit in the repo you changed; never push; I push from Windows.

COST RULES
- Default quality low/medium; high only on "final". One image per prompt, no variations unless asked,
  no regenerating without my say-so. No narration between images: reply with the file name only.
- Keep replies short. Do not re-read files you already read in this chat.

LANGUAGE: I write Hinglish/Roman Urdu or English. Explain to me in Hinglish; write files, prompts and
deliverables in English.
```

---

## How to use day to day

1. New Codex chat in the same project -> type `images 10` (or whatever command). It reads hot.md and the skill, nothing more.
2. When a chat has produced something worth keeping -> type `capture`.
3. Once a week or so -> `lint`, then push the vault from Windows (`tools/msk-sync.ps1 -Push`).
4. Old ChatGPT chats cannot be read by Codex automatically. To bring one in: copy its text, paste it into Codex with `capture`, and Codex files it.
