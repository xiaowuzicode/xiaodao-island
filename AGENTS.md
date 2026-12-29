# AGENTS.md

Guide for coding agents working in this repo. 给 AI 编程工具看的说明。

xiaodao-island is a static Astro 5 + Three.js site whose homepage is a playable 3D island. UI text and code comments are in Chinese.

## Commands

- `bun install`, `bun run dev` (http://localhost:4321), `bun run build` (output in `dist/`)
- `bun run check` runs every `check:*` script in parallel. Run it after touching anything in `src/island/`.

## Turning the island into someone's own site

1. **`src/site.config.ts`**: name, url, bio, channel, works, switches. Every page, RSS, `robots.txt`, `llms.txt` and structured data read from it.
   - `wechat: null` hides all QR codes. `handbook: false` hides handbook links. `milestones: false` removes the original author's five New Year plaques.
2. **`src/content/posts/*.md`**: replace the samples. Frontmatter: `title`, `summary`, `pubDate`; optional `cover`, `tags`, `series`, `seriesOrder`.
3. **`src/island/content.ts`**: the card text for each building (`PLACES`). Keep each `id`: labels, camera views and click targets depend on it.
4. **`src/island/videos.ts` and `src/data/videos.json`**: courses (`FEATURED`), the cinema film and recent videos. They point to the original author's Bilibili work, so replace them. Video links and the embedded player assume Bilibili ids; for another platform change `videoUrl` and `playerUrl`.
5. **`src/data/daily/*.json`, `src/data/handbook.json`**: sample content.
   If the handbook is not wanted, also delete `src/pages/handbook/`.
6. **`public/`**: favicon, avatar, `island/og.jpg`, `island/wechat-qr.jpg`, video covers. These are not MIT licensed and must be replaced.
7. **Vercel analytics**: `src/components/Analytics.astro`. Remove it if the site is hosted elsewhere.

Finish with `bun run check` and `bun run build`, then search `dist/` for the old name and domain.

## Working on the 3D island

- `layout.ts` owns coordinates and footprints. Anything placed on the ground must clear roads and buildings; `check:island` enforces this.
- `crowd-plan.ts` is pure data and logic for resident schedules; `crowd.ts` renders it. `check:crowd` simulates the full day.
- Festival editions live in `src/island/<name>/` and are switched by `festival.ts`. Preview with `?fest=xmas|ny|none`.
- Keep `three` pinned at `0.180.0` unless you retest the shaders.
- Reuse materials and merge geometry where neighbouring code does. Toggle light intensity, not visibility, to avoid shader recompiles.

## Conventions

- Absolute imports only: `@/…` maps to `src/…`.
- No new runtime dependencies without a strong reason.
- Never commit secrets or private content.
