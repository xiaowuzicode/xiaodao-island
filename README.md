<div align="center">

# xiaodao-island

**A playable 3D island personal blog built with Astro & Three.js.**  
64 scheduled residents · Custom GLSL ocean · 4 built-in mini-games · Live New Year fireworks · Zero backend.

English | [简体中文](README.zh-CN.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-xiaodao.ai-ffd166?style=for-the-badge&logo=vercel&logoColor=111)](https://xiaodao.ai)
[![New Year Edition](https://img.shields.io/badge/2027_Fireworks-Play_Now-ff6b6b?style=for-the-badge)](https://xiaodao.ai/?fest=ny)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge)](LICENSE)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxiaowuzicode%2Fxiaodao-island)

<br/>

[![xiaodao-island live 3D gameplay preview: 2027 fireworks, daylight island, pier fishing, winged skateboarding, and floating lanterns](docs/images/island-preview.gif)](https://xiaodao.ai)

**[Visit the Live Island →](https://xiaodao.ai)** · [New Year Fireworks](https://xiaodao.ai/?fest=ny) · [Daylight Mode](https://xiaodao.ai/?fest=none) · [Bilibili · 小岛Lab](https://space.bilibili.com/108463642)

</div>

> **Code-only public repository:** Personal articles and daily digests are replaced with a few sample entries so you can fork, swap in your own Markdown posts, and deploy your own 3D island website in minutes.

---

## Live 2027 New Year Fireworks Edition

[![New Year 2027 Fireworks Island: golden 2027 dot-matrix fireworks, lighthouse 2027 sign, floating wish lanterns, and sea reflections](docs/images/island-ny2027.jpg)](https://xiaodao.ai/?fest=ny)

The homepage automatically switches seasonal looks by date (currently live with the **2027 New Year Fireworks Island**), and visitors can toggle modes anytime via the top-right clock menu or URL parameters (`?fest=ny`, `?fest=none`):

- **Interactive Code Fireworks & Sea Reflections**: Tap anywhere in the night sky or press `Space` to launch procedural bursts (golden `2027` dot-matrix, chrysanthemum, willow, double-ring, full-island salvo) with real-time water reflections and WebAudio synthesized acoustics ([fireworks.ts](src/island/ny2027/fireworks.ts), [sound.ts](src/island/ny2027/sound.ts)).
- **Floating 2027 Wish Lanterns**: Type a New Year wish and release a glowing 3D Kongming lantern into the night sky ([lanterns.ts](src/island/ny2027/lanterns.ts)).
- **Illuminated Lighthouse & Coastal Milestone Plaques**: Backlit `2027` lighthouse beacon and 5 collision-checked coastal plaques showcasing interactive project cards ([decor.ts](src/island/ny2027/decor.ts)).
- **Date-Driven Festival Scheduler**: Mutually exclusive festival orchestration (ordinary / seasonal editions, with a Spring Festival slot pre-wired) ([festival.ts](src/island/festival.ts)).

---

## A Living 3D World

| Daylight Overview · 64 Scheduled Residents | Custom GLSL Ocean · Day-Night Cycle |
|---|---|
| ![Daylight 3D island overview with harbor, village, mountain, and lighthouse](docs/images/island-day.jpg) | ![Underwater shallow sea with rays, seagrass, coral reefs, and sand ripples](docs/images/ocean-life.jpg) |
| 64 islanders follow full 24-hour routines — commuting, fishing, shopping, and strolling the night market. Drag or fast-forward the bottom-right clock to watch the town come alive ([crowd-plan.ts](src/island/crowd-plan.ts)). | Procedural GLSL water refraction, caustics, sand ripples, seagrass, swimming marine life, full day-night lighting, sweeping lighthouse beams, and synthesized ocean waves ([ocean-glsl.ts](src/island/ocean-glsl.ts)). |

---

## 4 Built-in Mini-Games

| Pier Fishing | Slap the Mosquito |
|---|---|
| ![Pier fishing mini-game: bobber dips as a fish bites](docs/images/fishing.jpg) | ![Mosquito slapping mini-game with combo score](docs/images/mosquito-play.jpg) |
| Cast off the pier, wait for fish shadows, reel in tension-based catches that pull up older blog posts from your archive, and upgrade gear with earned shells ([fishing.ts](src/island/fishing.ts)). | 30-second single-file Canvas arcade game with combo multipliers. [Play Live](https://xiaodao.ai/play/mosquito/) · [Source](public/play/mosquito/index.html). |

| Island Skateboard | Island Postman |
|---|---|
| ![Winged skateboarding above rainbow clouds](docs/images/skate.jpg) | ![Island postman delivering six letters along a curved horizon](docs/images/postman.jpg) |
| Cruise, time-trial, or free-skate around the entire island — collect coins, sprout wings to soar above clouds, and ride a sky dragon. [Play Live](https://xiaodao.ai/play/skate/) · [Source](src/island/skate/). | Deliver 6 letters to 6 residents who actually walk around on their real daily schedules — ask neighbors for directions or scrub the island clock. [Play Live](https://xiaodao.ai/play/walk/) · [Source](src/island/walk/). |

---

## Under the Hood

- **100% Static, Zero Backend**: Built with Astro 5 + Three.js (`0.180.0`) + TypeScript. No database, no API keys, deploys anywhere static files run.
- **Single-Draw-Call Particle Fireworks**: Pooled GPU point sprites with persistent light intensity modulation (avoiding shader recompilation stutters) and synthesized WebAudio SFX.
- **Deterministic Geometry & Schedule Tests**: Ships with 9 runnable `bun` verification scripts checking building footprints, road clearance, 64-resident 1440-minute schedules, skate routes, and postman pathfinding.
- **Responsive Desktop & Mobile**: Smooth exponential-damped spherical camera, adaptive pixel ratio & FPS degradation guard, and touch-friendly controls.

---

## Quick Start

Requires **Node 20+** (or **Bun**). No environment variables or API keys needed.

```bash
git clone https://github.com/xiaowuzicode/xiaodao-island.git
cd xiaodao-island
bun install        # or npm install
bun run dev        # http://localhost:4321
bun run build      # static output in dist/
```

Run built-in geometry, festival, and mini-game checks:

```bash
bun run check:festival  # seasonal window & URL switcher checks
bun run check:ny        # New Year window & 5 coastal plaque clearance
bun run check:island    # zero-overlap building, lamp & path checks
bun run check:crowd     # 64 residents full-day schedule validation
bun run check:skate     # skateboard route, ramps & collectibles
bun run check:walk      # postman navigation, clues & full playthrough
```

---

## Make It Your Own

| What to Customize | Where to Put It |
|---|---|
| Blog posts (Markdown with `title` / `summary` / `pubDate`) | `src/content/posts/` (images in `public/posts/<slug>/images/`) |
| Daily digests (one JSON per day) | `src/data/daily/` |
| Video showcase & thumbnails | `src/data/videos.json`, `public/videos/` |
| Interactive handbook (`/handbook/<slug>/`) | `src/data/handbook.json`, `public/handbook/` |
| Site URL, About page & favicon/avatar | `astro.config.mjs`, `src/pages/about.astro`, `public/` |
| LLM-friendly site index | `public/llms.txt` |

---

## Project Structure

| Path | Description |
|---|---|
| `src/island/` | 3D island core: terrain, GLSL ocean (`ocean-glsl.ts`), marine life, lighthouse, sky, camera |
| `src/island/festival.ts` | Unified seasonal scheduler (date-driven + `?fest=` manual override) |
| `src/island/ny2027/` | New Year Fireworks Island: GPU firework engine, wish lanterns, lighthouse & coastal plaques, WebAudio SFX |
| `src/island/crowd-plan.ts`, `crowd.ts` | 64 scheduled island residents & pathfinding |
| `src/island/fishing*.ts` | Pier fishing mini-game & upgradeable gear |
| `src/island/skate/` | Island Skateboard 3D mini-game |
| `src/island/walk/` | Island Postman curved-horizon 3D mini-game |
| `public/play/mosquito/` | Single-HTML mosquito slapping mini-game |
| `src/pages/`, `src/lib/topics.ts` | Astro pages (home, posts, daily, topics, videos, archive) & keyword topic classifier |

---

## License

- **Code**: [MIT](LICENSE) — fork, customize, and deploy freely.
- **Personal Media Excluded**: The author's avatar, icons, video thumbnails, and personal promotional assets under `public/` remain copyright of the author. Please replace them with your own assets when deploying your site.
