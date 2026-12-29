# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Professional evaluators:** research PIs, labs, recruiters, and internship/fellowship reviewers deciding whether Hendry is worth a conversation. They arrive from a link on an application, email, or profile and skim quickly.
- **Fellow nerds:** the Linux / tilde / CTF / ham radio / Hacker News crowd who come for writeups and posts, often landing directly on a single post.

Friends (and Hendry, as a personal log) read it too, but design decisions serve the two audiences above.

## Product Purpose

internetguy.dev is Hendry Xu's (justanotherinternetguy / nyaarch) personal site and blog. A visit succeeds when the visitor comes away crediting Hendry: the research, awards, and work are clear and verifiable first; the writing (CTF writeups, general posts and hiking adventures) supports that picture and gives nerds a reason to stay.

## Positioning

A personal-web site written entirely by a human, in the author's own lowercase voice, that doubles as a credible record of real research (speech/linguistics + deep learning, world models) and real competition results — not a templated portfolio.

## Operating Context

- Static Astro site deployed to `internetguy.dev` via GitHub Actions (`.github/workflows/deploy.yml`, `public/CNAME`).
- Content lives in Markdown collections: `src/content/posts` (tagged `cyber`, `general`, `adventure`). `src/content/secret` exists but is not routed.
- Every piece of published writing is a post. Writing with a hand-built page (e.g. `/smoltrino.html`) also gets a Markdown file in `src/content/posts` holding only frontmatter, with `page:` set to its URL.
- Routes: `/` (bio + post columns), `/posts.html`, `/quotes.html` (data in `src/data/quotes.ts`), `/posts/<slug>.html`.

## Capabilities and Constraints

- `build.format: 'file'` keeps `/posts/<slug>.html` URLs; these existing URLs must keep working.
- `compressHTML: false` is deliberate (compression glued inline words together).
- The Style Manager holds a motion toggle and the palette (both persisted in `localStorage`, applied before first paint).
- Adding new post tags requires updating the zod enum in `src/content.config.ts`.
- Speed: CSS is inlined into each page (`build.inlineStylesheets: 'always'`), so page-only styles live in their own files under `src/styles/` and are imported by the page that needs them; keep `global.css` to what every page uses. Links prefetch on hover. The YouTube player (over 1 MB) only loads once the music player is hovered, focused or touched, or on phones once it is on screen.
- Post images in `public/assets/posts` are served as resized WebP copies made at build time by `scripts/post-images.mjs`; the originals are never modified.

## Brand Commitments

- **Voice:** lowercase, casual, first-person. Keep it.
- **Human-written only:** no LLM-written prose on the site. Design and code work must never rewrite, add, or "improve" Hendry's copy; ask before touching any words.
- **Personal-computer feel:** the site is a customized personal interface, not a templated portfolio. As of 2026-12-29 (requested by Hendry) it is the Common Desktop Environment (CDE), with a home page laid out after https://altalenae.neocities.org/. It uses CDE's real parts rather than lookalikes:
  - **Windows** (`Window.astro`, `src/scripts/desktop.ts`): dtwm frames that take focus, drag, minimize to an icon in place and maximize. The home page is a desktop of small ones; every other page is one File Manager-style window with its path on top (`Layout.astro`).
  - **Front Panel** (`FrontPanel.astro`): the navbar. Pages are workspaces, each with its own backdrop and colour; add one in `src/data/site.ts`, where `onCard` also puts it on the home card (`HomeCard.astro`).
  - **Colour:** 12 of CDE's own palettes (`src/data/palettes.ts`), shaded by Motif's formula (`src/utils/motif.ts`) and switched in the Style Manager. Crimson is the default. Style with the surface variables listed at the top of `global.css`, never fixed colours, or the other palettes break.
  - **Type** (`fonts.css`): Adobe's bitmap Helvetica for the interface (only at its real sizes: 14 and 17px), 9x15 `fixed` for code and Bitstream Charter for the quotes page, all from X11. Kelly Slab is for titles; Chakra Petch is for the text of posts and for readouts (dates, counts, times, the music player's display). Both were requested by Hendry.
  - **Icons and backdrops:** CDE's pixmaps (CC BY-SA 3.0, The Open Group; see `public/cde/LICENSE.txt`), converted by `scripts/cde-assets.py`.
  - Depth is a one or two pixel bevel: raised things can be pressed, sunken things hold content. No blur, no rounded corners. The only looping animation is the music player's meter while a song plays.
  - This replaced the Windows XP theme, which had replaced the Lain/navi terminal, frutiger aero and gas background ones (their assets stay in `public/` unreferenced).
- Handles: justanotherinternetguy, nyaarch, gentoouinely, internetguy. Links: GitHub, Mastodon (`rel="me"`), X `@avidlinuxusr`, Discord `@justanotherinternetguy`.

## Evidence on Hand

Real, linkable facts currently on the home page (`src/pages/index.astro`):

- Cornell University freshman, CS / mathematics / linguistics; Milstein Program researcher.
- IEEE publication on end-to-end speech conversion.
- ISEF 2025 — 1st place, CBIO (StutterZero); ISEF 2026 — 3rd place, SFTD + AAAI award (Terraformer).
- Work at Sync Labs (internship) and FluencyAI.
- Co-founder/maintainer of tilde@Cornell; CTFs with squid proxy lovers and Cornell Cybersec; ham Technician license; Wikipedia editor.
- ~16 published posts.

No testimonials, press, metrics, or images of projects exist; do not fabricate any.

## Product Principles

1. **Credibility is earned by specifics.** Real names, results, and links do the persuading; never pad with generic claims.
2. **The author's words, untouched.** Structure and presentation can change; the prose cannot without asking.
3. **Personality is not optional.** The personal-interface character is the brand, and it must coexist with a fast skim for evaluators.
4. **Posts are first-class entry points.** Many visitors land on a single post; every post page should orient them to who wrote it.
5. **Don't break the web.** Existing URLs stay stable.

## Accessibility & Inclusion

Motion must remain user-controllable (existing motion toggle); animated backgrounds should respect it.
