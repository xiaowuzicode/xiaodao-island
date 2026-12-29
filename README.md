<div align="center">

# xiaodao-island · 3D 小岛个人网站

**Turn your personal website into a 3D island people can actually play.**<br/>
**把个人网站做成一座可以玩的 3D 小岛。**

A free, open-source 3D personal website, blog and portfolio template built with Astro & Three.js.<br/>
64 residents with daily routines · custom GLSL ocean · 4 mini-games · zero backend

**English** | [简体中文](README.zh-CN.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-xiaodao.ai-ffd166?style=for-the-badge&logoColor=111)](https://xiaodao.ai)
[![Use this template](https://img.shields.io/badge/Use_this-template-2ea44f?style=for-the-badge&logo=github)](https://github.com/new?template_name=xiaodao-island&template_owner=xiaowuzicode)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxiaowuzicode%2Fxiaodao-island)

[![CI](https://github.com/xiaowuzicode/xiaodao-island/actions/workflows/ci.yml/badge.svg)](https://github.com/xiaowuzicode/xiaodao-island/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/xiaowuzicode/xiaodao-island?style=flat&logo=github)](https://github.com/xiaowuzicode/xiaodao-island/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

[![Live gameplay: New Year fireworks, daylight island, pier fishing, winged skateboarding and floating lanterns](docs/images/island-preview.gif)](https://xiaodao.ai)

[Visit the island](https://xiaodao.ai) · [Daylight](https://xiaodao.ai/?fest=none) · [New Year fireworks](https://xiaodao.ai/?fest=ny) · [Skateboard](https://xiaodao.ai/play/skate/) · [Postman](https://xiaodao.ai/play/walk/)

</div>

## Your own island in three steps

Node 20+ or [Bun](https://bun.sh). No API keys, no database, no environment variables.

```bash
git clone https://github.com/xiaowuzicode/xiaodao-island.git my-island
cd my-island && bun install      # or: npm install
bun run dev                      # or: npm run dev → http://localhost:4321
```

1. **Edit one file.** Name, domain, bio, social links and feature switches all live in [`src/site.config.ts`](src/site.config.ts).
2. **Drop in your posts.** Markdown files go in `src/content/posts/`. They show up in the lighthouse, the press house, and on the fish you catch.
3. **Deploy.** `bun run build` outputs plain static files in `dist/`. Vercel, Netlify, Cloudflare Pages or any static host will do.

> The island interface is currently in Chinese. Your posts can be in any language, and [help with an English UI](https://github.com/xiaowuzicode/xiaodao-island/issues) is very welcome.

### Or let your coding agent do it

The repo ships with [`AGENTS.md`](AGENTS.md), so Claude Code, Codex, Cursor and similar tools know where everything is. Open the project and paste:

```text
Read AGENTS.md, then turn this island into my personal website.
My name is ___, I do ___, my domain is ___, my links are ___.
Hide WeChat, the handbook and the original author's milestones, replace the sample
posts with a short welcome post, then run `bun run check` and `bun run build`.
```

## What's on the island

| Daylight Overview · 64 Scheduled Residents | Custom GLSL Ocean · Day-Night Cycle |
|---|---|
| ![Daylight 3D island overview with harbor, village, mountain, and lighthouse](docs/images/island-day.jpg) | ![Underwater shallow sea with rays, seagrass, coral reefs, and sand ripples](docs/images/ocean-life.jpg) |
| 64 islanders follow full 24-hour routines — commuting, fishing, shopping, and strolling the night market. Drag or fast-forward the bottom-right clock to watch the town come alive ([crowd-plan.ts](src/island/crowd-plan.ts)). | Procedural GLSL water refraction, caustics, sand ripples, seagrass, swimming marine life, full day-night lighting, sweeping lighthouse beams, and synthesized ocean waves ([ocean-glsl.ts](src/island/ocean-glsl.ts)). |

## Four mini-games

| Pier Fishing | Slap the Mosquito |
|---|---|
| ![Pier fishing mini-game: bobber dips as a fish bites](docs/images/fishing.jpg) | ![Mosquito slapping mini-game with combo score](docs/images/mosquito-play.jpg) |
| Cast off the pier, wait for fish shadows, reel in tension-based catches that pull up older blog posts from your archive, and upgrade gear with earned shells ([fishing.ts](src/island/fishing.ts)). | 30-second single-file Canvas arcade game with combo multipliers. [Play Live](https://xiaodao.ai/play/mosquito/) · [Source](public/play/mosquito/index.html). |

| Island Skateboard | Island Postman |
|---|---|
| ![Winged skateboarding above rainbow clouds](docs/images/skate.jpg) | ![Island postman delivering six letters along a curved horizon](docs/images/postman.jpg) |
| Cruise, time-trial, or free-skate around the entire island — collect coins, sprout wings to soar above clouds, and ride a sky dragon. [Play Live](https://xiaodao.ai/play/skate/) · [Source](src/island/skate/). | Deliver 6 letters to 6 residents who actually walk around on their real daily schedules — ask neighbors for directions or scrub the island clock. [Play Live](https://xiaodao.ai/play/walk/) · [Source](src/island/walk/). |

## Seasonal editions

[![New Year fireworks island: golden 2027 fireworks, lighthouse sign, floating wish lanterns and sea reflections](docs/images/island-ny2027.jpg)](https://xiaodao.ai/?fest=ny)

The island changes with the calendar. Christmas runs December 1–25, New Year fireworks December 26 – January 10, and Spring Festival is next. Preview any of them with `?fest=xmas`, `?fest=ny` or `?fest=none`, and change the dates in [`festival.ts`](src/island/festival.ts).

On the New Year island, tap the sky or press `Space` to launch fireworks, or write a wish and release it as a glowing lantern.

## Islands built with this template

| Island | By | What it is |
|---|---|---|
| [xiaodao.ai](https://xiaodao.ai) | [@xiaowuzicode](https://github.com/xiaowuzicode) | The original: AI engineering notes, videos and games |
| **Yours?** | | [Add your island](https://github.com/xiaowuzicode/xiaodao-island/issues/new?template=showcase.yml) |

## Customize

| What | Where |
|---|---|
| Name, domain, bio, links, feature switches | `src/site.config.ts` |
| Blog posts (`title`, `summary`, `pubDate`) | `src/content/posts/`, images in `public/posts/<slug>/images/` |
| Text on the island's buildings | `src/island/content.ts` |
| Daily digests (one JSON per day) | `src/data/daily/` |
| Videos and courses | `src/data/videos.json`, `src/island/videos.ts`, covers in `public/videos/` |
| Handbook pages | `src/data/handbook.json` |
| Festival dates | `src/island/festival.ts` |
| Favicon, avatar and share image | `public/`, `public/island/og.jpg` |

## How it works

- **Static by design.** Astro 5, Three.js 0.180 and TypeScript. No server, no database.
- **Almost everything is code.** Terrain, buildings, water, fish and fireworks are generated procedurally. Sound effects are synthesized with WebAudio.
- **Residents keep a schedule.** All 64 commute, fish, shop and stroll by the minute. Drag the clock to watch a whole day.
- **Tested geometry.** 10 scripts check building overlaps, road clearance, full-day schedules and game routes. Run them all with `bun run check` (needs Bun).
- **Phones first get a poster.** Mobile and data-saver visitors see a light image and choose when to load the 3D scene.

<details>
<summary><b>Project structure</b></summary>

| Path | What's inside |
|---|---|
| `src/island/` | Terrain, ocean, sea life, lighthouse, sky, camera |
| `src/island/crowd-plan.ts`, `crowd.ts` | Resident schedules and pathfinding |
| `src/island/fishing*.ts` | Pier fishing |
| `src/island/skate/`, `src/island/walk/` | Island Skateboard, Island Postman |
| `src/island/xmas/`, `src/island/ny2027/` | Christmas and New Year editions |
| `public/play/mosquito/` | Mosquito game in a single HTML file |
| `src/pages/` | Home, posts, daily, topics, videos, archive |

</details>

## Contributing

Bug reports, new buildings, new games and translations are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), or share ideas in [Discussions](https://github.com/xiaowuzicode/xiaodao-island/discussions).

If the island made you smile, a star helps other people find it.

## License

Code is [MIT](LICENSE). The author's avatar, icons, QR codes, video covers and promotional media under `public/` are not included, so please replace them with your own. This repository contains sample posts only; the author's articles are not part of it.
