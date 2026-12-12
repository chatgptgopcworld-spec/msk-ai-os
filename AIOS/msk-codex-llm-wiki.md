---
type: schema
role: codex-llm-wiki
created: 2026-11-01
updated: 2026-11-01
---
# LLM Wiki for Codex: everything I do in Codex lives in this vault

A pattern for building a personal knowledge base with an LLM, adapted for **OpenAI Codex
(ChatGPT desktop)** and for ICS-AIOS (the OS's name; on the Codex PC the vault folder is `Documents\ICS-AIOS`). This is an idea-and-rules file, designed to be copy-pasted
to the agent (Codex, Claude Code, or any other). The vault rules in [[msk-vault-map]] still apply;
where this file and the vault map overlap, the vault map wins.

## The core idea

Most people's experience with LLMs and documents looks like RAG: upload files, the LLM retrieves
chunks at question time, answers, and forgets. Nothing is built up.

Here the LLM incrementally builds and maintains a **persistent wiki**: a structured, interlinked
collection of markdown files between me and my raw sources. When something new arrives, the LLM
reads it, extracts what matters and integrates it into the existing wiki: updating entity pages,
revising topic summaries, flagging contradictions. Knowledge is compiled once and kept current,
not re-derived on every question.

**My extra rule for Codex:** Codex does not remember between chats, and long chats are what eat
my usage limit. So **nothing that matters may live only inside a Codex chat or project.** Every
chat, every project instruction, every style rule, every prompt list and every result summary is
captured into this vault. A new chat can then start small and read what it needs from the wiki,
instead of dragging a long history behind it.

I never (or rarely) write the wiki myself. The LLM writes and maintains it. I source, explore and
ask questions. Obsidian is the IDE, the LLM is the programmer, the wiki is the codebase.

## Architecture: three layers (plus the Codex capture area)

1. **Raw sources**: `raw/`. Immutable. The LLM reads from it during ingest and never edits it.
   Codex material lands in `raw/inbox/codex/` (chat transcripts or exports, the project
   instruction text copied from ChatGPT/Codex, screenshots, anything I paste). After ingest it
   moves to `raw/sources/YYYY/`, renamed `YYYY-MM-DD-short-slug.ext`.
2. **The wiki**: `wiki/` (or a project's own `wiki/`). Owned entirely by the LLM. Summaries,
   entities, concepts, topics, answers, the hot cache, the index, the log.
3. **The schema**: `AIOS/` (this file, `msk-me.md`, `msk-vault-map.md`, `msk-skill-map.md`,
   `skills/`) plus the pointer files `AGENTS.md` (Codex reads this) and `CLAUDE.md` (Claude reads
   this). Pointers only: they send every tool to the vault map. Rules and procedures live in one
   place each; never copy them into the pointer files.

### What from Codex gets captured, and where it goes

| Codex thing | Captured as | Where |
|---|---|---|
| A chat/session | one source page `src-YYYY-MM-DD-codex-<slug>`: goal, what was decided, what was made, open items | `wiki/sources/` |
| A Codex project and its instructions ("training") | a topic page for the project + the instruction text kept verbatim in the source | `wiki/topics/` |
| A reusable rule or style (image style, size, naming, quality) | a concept page, e.g. `codex-image-style` | `wiki/concepts/` |
| A repeatable workflow (e.g. "image batch") | a skill file `msk-skill-<name>.md`, listed in the skill map | `AIOS/skills/` |
| A prompt list / queue | a `prompts.md` with a tick for each finished prompt | the project folder |
| A good answer or analysis | an answer page | `wiki/answers/` |
| Generated files (images, drafts) | stay in the project's `deliverables/`; the source page lists them | project folder |
| Cost/usage lessons ("this setting cut usage") | a concept page `codex-usage-saving` | `wiki/concepts/` |

Work that has its own rules or client stays inside its **project** under `Projects/<name>/`
(see [[msk-skill-new-project]]); the main wiki only links to it. Projects never mix.

## Operations

### Start (every Codex session, in this order)
1. `AIOS/msk-me.md`: who I am and how to work with me.
2. `AIOS/msk-vault-map.md`: rules, layout, conventions.
3. `AIOS/msk-skill-map.md`: open the skill file that matches the job and follow it.
4. `wiki/hot.md` → `wiki/brain-index.md` → the last 5 entries of `wiki/brain-log.md`
   (`grep "^## \[" wiki/brain-log.md | tail -5`) → check `raw/inbox/` for new sources.
5. Inside a project folder, that project's own `CLAUDE.md` / hot cache applies after these.

Read context from `wiki/` only, never from `raw/` (vault rule 2). If the wiki does not hold the
answer, say so and offer to ingest or expand a page instead of digging in raw files.

### Capture (end of every meaningful Codex chat, or whenever I say "capture")
This is the Codex-specific operation. It is how "everything I used in Codex" ends up in the vault.
1. Put the chat's transcript or my pasted summary in `raw/inbox/codex/` (never edit it after).
2. Write the source page `src-YYYY-MM-DD-codex-<slug>` with frontmatter, key takeaways, decisions,
   deliverables made, and open threads.
3. Update every page it touches: the project/topic page, concept pages (rules, styles), entity
   pages. A single chat may touch several pages.
4. Add or update a skill if a repeatable procedure appeared.
5. Append to `brain-log.md`, update `brain-index.md`, **rewrite `hot.md`** ([[msk-skill-hot-cache]]).
6. Tell me in 3-5 lines what was filed and where.
Skip capture for throwaway chats (a quick question, a one-line fix) unless I ask.

### Ingest
I drop a source in `raw/inbox/` and say "ingest". Follow [[msk-skill-ingest]]: read it, discuss the
takeaways, write the summary page, update entity/concept/topic pages, move the original to
`raw/sources/YYYY/`, update index, log, hot cache. I prefer one source at a time with me involved;
batch ingest is fine when I ask for it.

### Query
I ask questions against the wiki. Read `hot.md`, then the index, then the relevant pages, and answer
with citations to source pages. Good answers get filed back as pages in `wiki/answers/`
([[msk-skill-file-answer]]) so explorations compound like ingested sources.

### Lint
When I say "lint" (or monthly), health-check the wiki ([[msk-skill-lint]], `tools/wiki_lint.py`):
contradictions, stale claims, orphan pages, concepts without a page, missing cross-references, gaps.
Also check that every Codex project and chat I mention has a page, and that `hot.md` is still current.

## Hot cache, index and log

- **`wiki/hot.md`: the hot cache.** Read first in every session, so it must be short, current and
  trustworthy: about 500 words, hard ceiling 600, **rewritten in full** (never appended). Fixed
  sections: What this vault is · How to work here · Current state of the main wiki · Active
  projects · Open threads · Recently changed (last ~5 items, dated). It only summarises what wiki
  pages already say, with `[[links]]`. Refresh at the end of every ingest, capture, lint or schema
  change. Each project keeps its own prefixed hot cache (e.g. `aj-hot`). Codex-related state (active
  Codex projects, standing image rules, current prompt queue) is one short bullet group under
  Active projects / Open threads, linking to the detail pages.
- **`wiki/brain-index.md`: the catalogue.** Sections: Hubs · Schema · Projects · Topics · Entities ·
  Concepts · Sources · Answers. One line per page:
  `- [[slug]] — one-line summary (n sources, updated YYYY-MM-DD)`. Updated on every ingest/capture.
- **`wiki/brain-log.md`: the timeline.** Append-only, newest at the bottom. Each entry starts
  `## [YYYY-MM-DD] ingest|query|lint|schema|capture | Title` followed by 1-5 bullets listing pages
  created or updated. Codex captures use the `capture` prefix.
- **`wiki/brain-overview.md`**: the big picture, current themes and open threads.

## Page conventions

- File names: lowercase-hyphen slugs, unique across the whole vault. Source pages start `src-`.
  Generic names get a prefix. Links are `[[slug]]`; linking to a page that doesn't exist yet is fine.
- Frontmatter on every wiki page:
  ```yaml
  type: source | entity | concept | topic | answer
  domains: [personal, research, business, learning, ...]
  sources: [src-..., src-...]
  created: YYYY-MM-DD
  updated: YYYY-MM-DD
  status: stub | active | stable
  ```
- Every non-obvious claim names its source page. The AI's own reasoning goes under `## Synthesis`.
- Contradictions are never silently overwritten: add a `## Contradictions` section with both
  claims, sources and dates, and note it in the log.

## Rules that never bend (short list; full list in [[msk-vault-map]])

- `raw/` is immutable (only the move out of `inbox/` during ingest).
- Context from `wiki/`, not `raw/`.
- Projects never mix; never copy one project's data or files into another.
- **No secrets in the vault:** never write API keys, passwords, banking details or 2FA codes into
  any page, source or repo. If a pasted chat contains one, redact it before filing.
- Personal material stays where I put it; summarise neutrally.
- Truth first: never invent facts, figures or results; unknowns stay as [BRACKETS].
- Change only what I asked; leave everything else as approved.
- Commit in the repo that changed; sync per [[msk-skill-git-sync]]. I push from Windows.

## Working with Codex: keep usage low

The reason this file exists is partly cost. Image generation is the most expensive thing Codex does,
and long chats make each image more expensive. So:
- **Rules live in the vault, not in the chat.** A fresh chat reads `AGENTS.md` → the skill → the
  prompt queue and starts at near-zero history. Open a new chat every 10-15 images.
- **Default to low/medium quality.** "Final" quality only when I say `final`.
- **One image per prompt** unless I ask for variations. No regenerating without my say-so.
- **No narration between images.** Reply with the file name, nothing more.
- **Fix prompts before running them**, not by regenerating. Drafts first, finals for keepers.
- Keep the image-batch procedure as one skill file with a `prompts.md` queue that ticks off finished
  items, so a stopped run resumes without redoing anything.

## Tips

- Obsidian Web Clipper → clip into `raw/inbox/`. Set the attachment folder to `raw/assets/`.
- Obsidian graph view shows hubs and orphans. Dataview can query the frontmatter; Marp makes slides.
- The vault is a git repo of markdown: version history and backup for free.
- Model choice: a mid-tier/fast model with low reasoning for routine filing and batch image runs; the
  strongest model only for heavy analysis and synthesis.

## Why this works

The tedious part of a knowledge base is the bookkeeping: cross-references, current summaries,
consistency. LLMs don't get bored and can touch many files in one pass, so maintenance cost is near
zero. My job is to curate, direct and decide. Capturing every Codex chat means the work I do there
compounds instead of vanishing into chat history, and a new chat never has to start from scratch.

## Note

Everything here is modular and co-evolves with use. When a convention changes, update this file and
the relevant skill, and log it as a `schema` entry.
