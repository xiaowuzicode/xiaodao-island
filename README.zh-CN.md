<div align="center">

# xiaodao-island · 3D 小岛个人网站

**把个人网站做成一座可以玩的 3D 小岛。**

免费开源的 3D 个人网站 / 个人博客 / 作品集模板，用 Astro + Three.js 搭建。<br/>
64 位按作息生活的居民 · GLSL 实时海水 · 4 个小游戏 · 零后端

[English](README.md) | **简体中文**

[![在线体验](https://img.shields.io/badge/在线体验-xiaodao.ai-ffd166?style=for-the-badge&logoColor=111)](https://xiaodao.ai)
[![用这个模板](https://img.shields.io/badge/用这个模板-新建我的岛-2ea44f?style=for-the-badge&logo=github)](https://github.com/new?template_name=xiaodao-island&template_owner=xiaowuzicode)
[![一键部署](https://img.shields.io/badge/一键部署-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxiaowuzicode%2Fxiaodao-island)

[![CI](https://github.com/xiaowuzicode/xiaodao-island/actions/workflows/ci.yml/badge.svg)](https://github.com/xiaowuzicode/xiaodao-island/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/xiaowuzicode/xiaodao-island?style=flat&logo=github)](https://github.com/xiaowuzicode/xiaodao-island/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

[![小岛实机动态预览：跨年烟花、白昼全景、码头钓鱼、滑板飞天与孔明灯](docs/images/island-preview.gif)](https://xiaodao.ai)

[上岛逛逛](https://xiaodao.ai) · [白天的岛](https://xiaodao.ai/?fest=none) · [跨年烟花](https://xiaodao.ai/?fest=ny) · [滑板环岛](https://xiaodao.ai/play/skate/) · [小岛邮差](https://xiaodao.ai/play/walk/) · [B 站 · 小岛Lab](https://space.bilibili.com/108463642)

</div>

## 三步拥有你自己的岛

需要 Node 20+ 或 [Bun](https://bun.sh)。不用密钥，不用数据库，不用配环境变量。

```bash
git clone https://github.com/xiaowuzicode/xiaodao-island.git my-island
cd my-island && bun install      # 或 npm install
bun run dev                      # 或 npm run dev → http://localhost:4321
```

1. **改一个文件。** 站名、域名、简介、社交链接和功能开关都在 [`src/site.config.ts`](src/site.config.ts)。
2. **放进你的文章。** Markdown 放到 `src/content/posts/`，灯塔和岛刊社会自动更新，钓鱼时也能钓到旧文章。
3. **部署上线。** `bun run build` 生成的 `dist/` 是纯静态文件，Vercel、Netlify、Cloudflare Pages 或任何静态空间都能放。

### 也可以让 AI 帮你改

仓库自带 [`AGENTS.md`](AGENTS.md)，Claude Code、Codex、Cursor 这类工具读完就知道每样东西在哪。打开项目，把这段话填好发给它：

```text
先读 AGENTS.md，再把这座岛改成我的个人网站。
我叫 ___，我是做 ___ 的，域名是 ___，社交链接是 ___。
隐藏公众号、手册和原作者的年度路牌，把示例文章换成一篇简短的欢迎文章，
最后跑一遍 bun run check 和 bun run build。
```

制作过程见 B 站：[《我的 3D 小岛是怎么做出来的？》](https://www.bilibili.com/video/BV1SDHG6GEih/) · [《我把整座 3D 小岛开源了》](https://www.bilibili.com/video/BV1zmyYzsEjG/)

## 岛上有什么

| 白昼全景 · 64 位日程居民 | 浅海生态 · 昼夜与灯塔 |
|---|---|
| ![白天的小岛全景：海岸、建筑与灯塔](docs/images/island-day.jpg) | ![浅海近景：鳐鱼游过水草、礁石和沙纹](docs/images/ocean-life.jpg) |
| 岛上住着 64 位按各自作息过一天的居民（上班、钓鱼、逛夜市），右下角时钟可拖动或快进。日程实现：[crowd-plan.ts](src/island/crowd-plan.ts)。 | 海水颜色、折射、沙纹、水草与游动鱼群全部由 GLSL 与代码实时绘制，带完整昼夜循环、灯塔光束与海浪声。海水入口：[ocean-glsl.ts](src/island/ocean-glsl.ts)。 |

## 四个内置小游戏

| 码头钓鱼 | 啪！拍蚊子 |
|---|---|
| ![码头钓鱼：浮标沉下去，鱼咬钩了](docs/images/fishing.jpg) | ![拍蚊子：拍子追着蚊子，连击加分](docs/images/mosquito-play.jpg) |
| 首页点「钓鱼」接过周伯的鱼竿：甩竿、等鱼咬钩收线，钓上来的鱼叼着一篇旧文章，攒贝壳还能升级渔具。代码：[fishing.ts](src/island/fishing.ts)。 | 30 秒单文件 Canvas 拍蚊子，连击加分；在 B 站 Toy 版自动接入官方排行榜。[在线玩](https://xiaodao.ai/play/mosquito/) · [B 站 Toy](https://www.bilibili.com/toy/paiwenzi/index.html) · [制作视频](https://www.bilibili.com/video/BV1hP4n6LEHo/)。代码：[public/play/mosquito/index.html](public/play/mosquito/index.html)。 |

| 滑板环岛 | 小岛邮差 |
|---|---|
| ![滑板环岛：长出翅膀，从彩虹底下飞过去](docs/images/skate.jpg) | ![小岛邮差：码头上，邮差把六封信交给少年](docs/images/postman.jpg) |
| 逛岛、挑战、自由滑三种模式，沿途收金币、找彩铅，半路长出翅膀飞上云，还能骑龙。[在线玩](https://xiaodao.ai/play/skate/) · [B 站 Toy](https://www.bilibili.com/toy/huaban/index.html) · [视频](https://www.bilibili.com/video/BV1k8W667EaZ/)。代码：[src/island/skate/](src/island/skate/)。 | 替邮差送六封信给六位按作息移动的岛民：问路、拨钟等出门，弯曲地平线像一颗小星球。[在线玩](https://xiaodao.ai/play/walk/) · [B 站 Toy](https://www.bilibili.com/toy/youchai/index.html) · [视频](https://www.bilibili.com/video/BV12TsB6EEav/)。代码：[src/island/walk/](src/island/walk/)。 |

## 节日装扮

[![跨年烟花岛实机画面：金色 2027 烟花、灯塔灯牌、孔明灯与海面倒影](docs/images/island-ny2027.jpg)](https://xiaodao.ai/?fest=ny)

小岛会跟着日历换装：12 月 1 日到 25 日是圣诞岛，12 月 26 日到 1 月 10 日是跨年烟花岛，下一个是春节。随时可以用 `?fest=xmas`、`?fest=ny`、`?fest=none` 预览，日期在 [`festival.ts`](src/island/festival.ts) 里改。

跨年岛上点夜空或按空格就能放烟花，也可以写一句愿望，放飞一盏孔明灯。

## 邻居岛

用这个模板搭了自己的网站？欢迎来登记，大家互相串门。

| 小岛 | 岛主 | 介绍 |
|---|---|---|
| [xiaodao.ai](https://xiaodao.ai) | [@xiaowuzicode](https://github.com/xiaowuzicode) | 原版小岛：AI 工程笔记、视频和小游戏 |
| **你的岛** | | [登记我的岛](https://github.com/xiaowuzicode/xiaodao-island/issues/new?template=showcase.yml) |

## 换成你自己的内容

| 内容 | 位置 |
|---|---|
| 站名、域名、简介、链接、功能开关 | `src/site.config.ts` |
| 文章（`title` / `summary` / `pubDate`） | `src/content/posts/`，配图放 `public/posts/<slug>/images/` |
| 岛上每栋房子的文字 | `src/island/content.ts` |
| 日报（一天一个 JSON） | `src/data/daily/` |
| 视频与课程 | `src/data/videos.json`、`src/island/videos.ts`，封面放 `public/videos/` |
| 手册 | `src/data/handbook.json` |
| 节日日期 | `src/island/festival.ts` |
| 图标、头像与分享图 | `public/`、`public/island/og.jpg` |

## 它是怎么做的

- **纯静态。** Astro 5 + Three.js 0.180 + TypeScript，没有服务器，也没有数据库。
- **几乎全是代码。** 地形、建筑、海水、鱼群和烟花都由程序生成，音效用 WebAudio 合成。
- **居民有作息。** 64 个人按分钟上班、钓鱼、买菜、逛夜市，拖动时钟就能看完一整天。
- **摆放有自检。** 10 个脚本检查建筑重叠、道路避让、全天日程和游戏路线，`bun run check` 一次跑完（需要 Bun）。
- **手机先看图。** 手机和省流量模式先显示一张静态岛图，点一下才加载 3D。

<details>
<summary><b>目录结构</b></summary>

| 路径 | 说明 |
|---|---|
| `src/island/` | 地形、海水、鱼群、灯塔、天空与镜头 |
| `src/island/crowd-plan.ts`、`crowd.ts` | 居民日程与寻路 |
| `src/island/fishing*.ts` | 码头钓鱼 |
| `src/island/skate/`、`src/island/walk/` | 滑板环岛、小岛邮差 |
| `src/island/xmas/`、`src/island/ny2027/` | 圣诞岛与跨年岛 |
| `public/play/mosquito/` | 单 HTML 拍蚊子 |
| `src/pages/` | 首页、文章、日报、专题、视频与归档 |

</details>

## 参与进来

欢迎提 Bug、加建筑、做新游戏、翻译界面。先看 [CONTRIBUTING.md](CONTRIBUTING.md)，有想法可以到 [讨论区](https://github.com/xiaowuzicode/xiaodao-island/discussions) 聊。

如果你喜欢这座岛，点个 Star，能让更多人看到它。

## 许可

代码采用 [MIT](LICENSE) 协议。`public/` 下的作者头像、图标、二维码、视频封面和宣传素材不在授权范围内，搭站时请换成你自己的。仓库里只有示例文章，不包含作者的正式文章。
