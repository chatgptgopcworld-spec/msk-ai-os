---
type: hot-cache
updated: 2026-12-03
word_budget: 500
---
# Hot cache

The most important context in the vault, about 500 words. Read first every session; rewrite (don't append) after every ingest. Detail lives on the linked pages.

## What this vault is
MSK AI OS is the user's second brain, an Obsidian vault maintained by Claude on the LLM Wiki pattern. The user curates sources and asks questions; Claude reads, summarises, files and links. General knowledge goes in `wiki/`; work with its own rules lives in self-contained projects under `Projects/`, each with its own `CLAUDE.md`.

## How to work here
- Who the user is: [[msk-me]] (read first). Rules/layout: [[msk-vault-map]]. Procedures: [[msk-skill-map]] → one skill file per job. `CLAUDE.md`/`AGENTS.md` are pointers only.
- Context about the user: hot.md → [[brain-index]] → linked pages. Read `wiki/` only, never `raw/`.
- Sources: drop in `raw/inbox/`, then move to `raw/sources/YYYY/` (never edited). Claims cite a source; contradictions recorded, not overwritten.
- Never mix projects; imported projects keep their own file names and git repos. Timeline [[brain-log]] · big picture [[brain-overview]].

## Current state of the main wiki
Set up 22 Oct 2026. No sources ingested yet; inbox empty.

## Active projects
- **Pakistan Legal Aid** ([[legal-hot|hot cache]]): verified law and forum wiki for drafting complaints to Pakistani bodies (truth first, statute text verbatim). 27 section pages (PECA, PPC, Qanun-e-Shahadat); forums NCCIA, police FIR / s.22-A, SMPRA. Gaps ([[legal-gaps]]): no Cr.P.C.; Constitution to 2017; PPC to Dec 2023.
- **Learn Core** ([[lc-hot|hot cache]]): Monetics LearnCore, the reusable LMS product; the same LMS drifted into three copies; owner chose one master core, plan awaiting approval ([[lc-master-core-plan]]).
- **Artjenny** ([[aj-hot|hot cache]]): client work for artjenny, a Busan caricature artist (Facebook 172K). YouTube kit and channel images done; channel not created yet.
- **Moonshot Media** ([[ms-hot|hot cache]]): the owner's brand (moonshotmedia.in). Three rounds of brand kits; 10 premium directions (5 Media, 5 Studios) await the owner's shortlist.
- **HR ICS (PWD) STUDIO 404** ([[hr-hot|hot cache]]): ICS [PWD] Studio 404 hiring system; files versioned from v1.0.0.
- **AI Automation - Studio-404** ([[s404-hot|hot cache]]): ICS Research Portal (Netlify site, Apps Script, Chrome extension); files versioned from v1.0.0, auto-saved from the Claude project.
- **StudioMirror By Studio404** ([[sm-hot|hot cache]]): the owner's office edition of InvoMirror (their Invotic Android-mirroring app), rebranded to Studio404 and unlocked via a build toolkit; runnable build at `%USERPROFILE%\StudioMirror\`.
- **Klipr** ([[klipr-hot|hot cache]]): the owner's own Windows desktop app that clips long videos and live streams into on-device captioned vertical shorts (Electron + React + Python FastAPI; Create, Live, Streams, captions, reframe/gaming split). Source is its own repo outside the vault; installer `Klipr-Setup-1.0.0.exe`.
- **Real Estate & Developers** ([[fre-hot|hot cache]]): client work for Fareed Real Estate & Developers (Lahore). Two audit rounds of their business web app done (49 bugs, pros/cons); reports not yet sent to the client.
- **AI OS Blueprint** ([[aios-hot|hot cache]]): Nick Milo's "AI OS" from 6 videos (own your knowledge + AI instructions as files; rent the tool). Its [[aios-msk-adoption-plan]] gave this vault its AIOS layer; `me.md`, a personal-notes area and a Calendar layer still open.
- **Hamzi Prompts** ([[Projects/Hamzi Prompts/wiki/hot|hot cache]], formerly "AI Brain"): wiki for hamziprompts.com: AI-video prompt library, memberships, community, academy. Code: `Documents\hamzi-lms`.
- **Prompts Website** ([[Projects/Prompts Website/wiki/hot|hot cache]]): earlier general wiki, plus the SoniPrompts / PromptsStudio rebuild (`projects/soniprompts/`).
- **Ubaid Automation** ([[Projects/Ubaid Automation/wiki/hot|hot cache]]): Ubaidoo client-work wiki (Automation site + Academy LMS; `projects/ubaidooautomation/`).

## Open threads
- GitHub: all repos pushed on 22 Oct; Learn Core's product repo pushes on the next `MSK-SYNC-PUSH.cmd`.
- Five new law files in `Projects/Pakistan Legal Aid/raw/source-laws/md` await the user's go-ahead.
- AI OS adoption: fill the [BRACKETS] in [[msk-me]]; decide on a Calendar/daily-brief layer and a personal-notes area.

## Recently changed
- 3 Dec 2026: new project **Real Estate & Developers** (client audit of the Fareed Real Estate web app; two reports).
- 22 Nov 2026: new project **Klipr** (owner's desktop clipping app; built the Streams tab, hardened Google sign-in, rebuilt the installer).
- 21 Nov 2026: new project **StudioMirror By Studio404** (office edition of InvoMirror; rebranded, unlocked build toolkit).
- 17 Nov 2026: new project **AI Automation - Studio-404** (ICS Research Portal, versioned).
- 17 Nov 2026: new project **HR ICS (PWD) STUDIO 404**.
- 17 Nov 2026: new project **Moonshot Media** (brand kits).
