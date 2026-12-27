<div align="center">

# xiaodao-island · 小岛AI 网站源码

**用 Astro + Three.js 搭出来的 3D 可玩小岛个人博客。**  
64 位日程居民 · GLSL 实时海水 · 4 个内置小游戏 · 跨年代码烟花 · 零后端纯静态部署。

[English](README.md) | 简体中文

[![在线体验](https://img.shields.io/badge/在线体验-xiaodao.ai-ffd166?style=for-the-badge&logo=vercel&logoColor=111)](https://xiaodao.ai)
[![跨年烟花版](https://img.shields.io/badge/2027_跨年烟花-立刻上岛-ff6b6b?style=for-the-badge)](https://xiaodao.ai/?fest=ny)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge)](LICENSE)
[![Deploy with Vercel](https://img.shields.io/badge/一键部署-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxiaowuzicode%2Fxiaodao-island)

<br/>

[![小岛实机动态预览：2027 跨年烟花、白昼 3D 全景、码头钓鱼、滑板长翅膀飞天与孔明灯](docs/images/island-preview.gif)](https://xiaodao.ai)

**[上岛逛逛 →](https://xiaodao.ai)** · [跨年烟花版](https://xiaodao.ai/?fest=ny) · [平时白昼版](https://xiaodao.ai/?fest=none) · [B 站 · 小岛Lab](https://space.bilibili.com/108463642)

</div>

> 本仓库**只放网站代码与少量示例内容**，真实文章与日报在私有仓库中维护；代码更新时会同步过来，你可以直接 Fork 换成自己的 Markdown 文章上线。制作过程拆解见 B 站：[《我的 3D 小岛是怎么做出来的？》](https://www.bilibili.com/video/BV1SDHG6GEih/)、[《搞懂 Git Worktree，再 Vibe Coding》](https://www.bilibili.com/video/BV15kxN6gEge/)。

---

## 跨年烟花岛（当前线上版本）

[![跨年烟花岛实机画面：金色 2027 代码烟花在夜空绽放，灯塔亮起 2027 铭牌，孔明灯升起，海面映出烟花倒影](docs/images/island-ny2027.jpg)](https://xiaodao.ai/?fest=ny)

首页按日期自动切换节日装扮，目前默认为 **2027 跨年烟花岛**，也可点右上角时间菜单或通过地址栏参数（`?fest=ny` / `?fest=none`）随时切换：

- **代码烟花 & 海面倒影**：点击夜空或按空格随时放烟花，支持金色 `2027` 点阵烟花、菊花 / 垂柳 / 双环等多种花型与全岛齐射，带实时海面倒影与 WebAudio 合成音效（[fireworks.ts](src/island/ny2027/fireworks.ts)、[sound.ts](src/island/ny2027/sound.ts)）。
- **2027 心愿孔明灯**：写下新年愿望，亲手放飞一盏发光的 3D 孔明灯飘向夜空（[lanterns.ts](src/island/ny2027/lanterns.ts)）。
- **灯塔 2027 与海岸路牌**：灯塔亮起 2027 背光铭牌与暖金灯冠，海岸沿线立起 5 块年度实验路牌，点击可查看对应作品卡片（[decor.ts](src/island/ny2027/decor.ts)）。
- **统一节日调度**：同一套调度器按日期管理平时与各节期装扮（已预留春节槽位），互不冲突（[festival.ts](src/island/festival.ts)）。

---

## 小岛风貌

| 白昼全景 · 64 位日程居民 | 浅海生态 · 昼夜与灯塔 |
|---|---|
| ![白天的小岛全景：海岸、建筑与灯塔](docs/images/island-day.jpg) | ![浅海近景：鳐鱼游过水草、礁石和沙纹](docs/images/ocean-life.jpg) |
| 岛上住着 64 位按各自作息过一天的居民（上班、钓鱼、逛夜市），右下角时钟可拖动或快进。日程实现：[crowd-plan.ts](src/island/crowd-plan.ts)。 | 海水颜色、折射、沙纹、水草与游动鱼群全部由 GLSL 与代码实时绘制，带完整昼夜循环、灯塔光束与海浪声。海水入口：[ocean-glsl.ts](src/island/ocean-glsl.ts)。 |

---

## 四个内置小游戏

| 码头钓鱼 | 啪！拍蚊子 |
|---|---|
| ![码头钓鱼：浮标沉下去，鱼咬钩了](docs/images/fishing.jpg) | ![拍蚊子：拍子追着蚊子，连击加分](docs/images/mosquito-play.jpg) |
| 首页点「钓鱼」接过周伯的鱼竿：甩竿、等鱼咬钩收线，钓上来的鱼叼着一篇旧文章，攒贝壳还能升级渔具。代码：[fishing.ts](src/island/fishing.ts)。 | 30 秒单文件 Canvas 拍蚊子，连击加分；在 B 站 Toy 版自动接入官方排行榜。[在线玩](https://xiaodao.ai/play/mosquito/) · [B 站 Toy](https://www.bilibili.com/toy/paiwenzi/index.html) · [制作视频](https://www.bilibili.com/video/BV1hP4n6LEHo/)。代码：[public/play/mosquito/index.html](public/play/mosquito/index.html)。 |

| 滑板环岛 | 小岛邮差 |
|---|---|
| ![滑板环岛：长出翅膀，从彩虹底下飞过去](docs/images/skate.jpg) | ![小岛邮差：码头上，邮差把六封信交给少年](docs/images/postman.jpg) |
| 逛岛、挑战、自由滑三种模式，沿途收金币、找彩铅，半路长出翅膀飞上云，还能骑龙。[在线玩](https://xiaodao.ai/play/skate/) · [B 站 Toy](https://www.bilibili.com/toy/huaban/index.html) · [视频](https://www.bilibili.com/video/BV1k8W667EaZ/)。代码：[src/island/skate/](src/island/skate/)。 | 替邮差送六封信给六位按作息移动的岛民：问路、拨钟等出门，弯曲地平线像一颗小星球。[在线玩](https://xiaodao.ai/play/walk/) · [B 站 Toy](https://www.bilibili.com/toy/youchai/index.html) · [视频](https://www.bilibili.com/video/BV12TsB6EEav/)。代码：[src/island/walk/](src/island/walk/)。 |

---

## 本地运行

需要 Node 20+（推荐 Bun），无需任何密钥或环境变量：

```bash
git clone https://github.com/xiaowuzicode/xiaodao-island.git
cd xiaodao-island
bun install        # 或 npm install
bun run dev        # 启动开发服：http://localhost:4321
bun run build      # 构建静态产物到 dist/
```

内置几何与逻辑自检脚本：

```bash
bun run check:festival  # 节日调度与地址栏切换
bun run check:ny        # 跨年节期与 5 块海岸路牌避障校验
bun run check:island    # 建筑、路灯、路面与岛民路线无冲突
bun run check:crowd     # 64 位居民全天日程
bun run check:skate     # 滑板环岛路线与道具检查
bun run check:walk      # 小岛邮差整套寻路与通关检查
```

---

## 换成你自己的内容

| 内容类型 | 放置位置 |
|---|---|
| 文章（Markdown，含 `title` / `summary` / `pubDate`） | `src/content/posts/`（配图放 `public/posts/<slug>/images/`） |
| 每日日报（一天一个 JSON） | `src/data/daily/` |
| B 站视频列表与封面 | `src/data/videos.json`、`public/videos/` |
| 实战手册（生成 `/handbook/<slug>/`） | `src/data/handbook.json`、`public/handbook/` |
| 站点域名、关于页与站点图标 | `astro.config.mjs`、`src/pages/about.astro`、`public/` |
| 给 AI 爬虫读的站点说明 | `public/llms.txt` |

---

## 目录结构

| 路径 | 说明 |
|---|---|
| `src/island/` | 3D 小岛核心：地形、GLSL 海水（`ocean-glsl.ts`）、鱼群、灯塔、昼夜与相机 |
| `src/island/festival.ts` | 统一节日调度（按日期自动切换 + `?fest=` 手动预览） |
| `src/island/ny2027/` | 跨年烟花岛：代码烟花引擎、2027 愿望孔明灯、灯塔与年度路牌、程序化音效 |
| `src/island/crowd-plan.ts`、`crowd.ts` | 64 位居民的日常作息与寻路 |
| `src/island/fishing*.ts` | 码头钓鱼小游戏与渔具升级 |
| `src/island/skate/` | 滑板环岛小游戏 |
| `src/island/walk/` | 小岛邮差小游戏 |
| `public/play/mosquito/` | 拍蚊子小游戏（单 HTML，兼容 B 站 Toy 排行榜） |
| `src/pages/`、`src/lib/topics.ts` | 站点页面（首页、文章、日报、专题、视频、归档）与自动专题归类 |

---

## 许可

- **代码**：[MIT](LICENSE)，可自由修改与部署。
- **不在 MIT 范围内**：作者个人头像、站点图标、视频封面及宣传媒体文件（`public/` 下的个人素材）版权归作者所有，复用搭站时请替换为你自己的素材。
