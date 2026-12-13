# xiaodao-island · 小岛AI 网站的代码

[xiaodao.ai](https://xiaodao.ai) 的网站代码：一个 Astro 静态站，首页是一座可以逛的 3D 小岛（three.js），文章、日报和视频都住在岛上。

[![白天的小岛全景：海岸、建筑与灯塔](docs/images/island-day.jpg)](https://xiaodao.ai)

[上岛逛逛 →](https://xiaodao.ai)

这个仓库**只放代码**，文章和日报换成了几篇示例。真正的网站内容在另一个私有仓库里，网站代码有更新时会同步过来。

- 怎么做出来的，B 站有两支视频拆过：[《我的 3D 小岛是怎么做出来的？》](https://www.bilibili.com/video/BV1SDHG6GEih/)（海水、鱼群、灯塔一层层拆开）和[《搞懂 Git Worktree，再 Vibe Coding》](https://www.bilibili.com/video/BV15kxN6gEge/)。
- 很多代码是我和 AI（Claude、Codex）一起写的。

## 岛上有什么

下面都是网站实际运行的画面。

| 浅海里的生命 | 黄昏与灯塔 |
|---|---|
| ![浅海近景：鳐鱼游过水草、礁石和沙纹](docs/images/ocean-life.jpg) | ![黄昏小岛：灯塔照向海面，岸边灯光亮起](docs/images/island-dusk.jpg) |
| 海水颜色、折射、沙纹、水草和游动的鱼，都由代码绘制。海水入口：[ocean-glsl.ts](src/island/ocean-glsl.ts)。 | 岛上有昼夜变化、灯塔和海浪声。相关实现都在 [src/island/](src/island/)。 |

## 圣诞小岛 · 风车小镇

[![圣诞小岛夜景，雪橇飞过运河，水上列车驶向雪湾站](public/gpt/harbor.jpg)](https://xiaodao.ai/gpt)

[逛圣诞岛](https://xiaodao.ai/gpt) · [坐进车厢](https://xiaodao.ai/gpt#window) · [看冰糖葫芦摊](https://xiaodao.ai/gpt#tanghulu) · [跟雪橇飞](https://xiaodao.ai/gpt#sleigh)

原版仍在 `/`，圣诞岛单独放在 `/gpt`。拖动旋转，滚轮或双指缩放。选「雪橇」再切到「圣诞老人」或「驯鹿」，点一下角色可以打招呼。右上角的音符开启《铃儿响叮当》雪橇进行曲。旋律出自 James Lord Pierpont 的[1857 年作品](https://www.loc.gov/item/2023812429/)，本项目重新编曲并合成录音。

入口在 [gpt.astro](src/pages/gpt.astro)，3D 场景在 [src/gpt/](src/gpt/)。[rail.ts](src/gpt/rail.ts) 把车轮和轨枕放到同一条弧线上，[flight.ts](src/gpt/flight.ts) 让五头驯鹿转弯时保持间距，[tour.ts](src/gpt/tour.ts) 处理跟车、跟飞和车窗视角。

本地启动后打开 [localhost:4321/gpt](http://localhost:4321/gpt)，可以分别运行下面三组检查。

```bash
bun src/gpt/rail.check.ts
bun src/gpt/flight.check.ts
bun src/gpt/music.check.ts
```

## 四个小游戏

| 码头钓鱼 | 啪！拍蚊子 |
|---|---|
| ![码头钓鱼：浮标沉下去，鱼咬钩了](docs/images/fishing.jpg) | ![拍蚊子：拍子追着蚊子，连击加分](docs/images/mosquito-play.jpg) |
| 首页点「钓鱼」接过周伯的鱼竿：甩竿、等鱼影游过来、咬钩时收竿，钓上来的鱼叼着一篇旧文章。代码在 [fishing.ts](src/island/fishing.ts)。 | 30 秒拍蚊子，连着拍中有连击加分。单个 HTML 文件，canvas 画面，[在线玩](https://xiaodao.ai/play/mosquito/)。代码在 [public/play/mosquito/index.html](public/play/mosquito/index.html)。 |

拍蚊子也上架了 B站 Toy，在那里玩能上排行榜：[bilibili.com/toy/paiwenzi](https://www.bilibili.com/toy/paiwenzi/index.html)。同一份代码在 B站 里会加载官方 SDK，交分数、拉排行榜；在别处打开只显示自己的分数，结束时给一个去 B站 的入口。

![拍蚊子结束画面：得分、最高连击和「去 B站 玩，能上排行榜」](docs/images/mosquito-end.jpg)

做这个游戏和上架 Toy 的过程，B 站有一支视频：[《B站点开就能玩的小游戏是怎么做的？拆完我也用 AI 做了一个》](https://www.bilibili.com/video/BV1hP4n6LEHo/)。

| 滑板环岛 | 小岛邮差 |
|---|---|
| ![滑板环岛：长出翅膀，从彩虹底下飞过去](docs/images/skate.jpg) | ![小岛邮差：码头上，邮差把六封信交给少年](docs/images/postman.jpg) |
| 踩着滑板绕岛一圈：逛岛、挑战、自由滑三种玩法，路上收金币、找彩铅，半路长出翅膀飞上云，还能骑龙。[在线玩](https://xiaodao.ai/play/skate/) · [B站 Toy](https://www.bilibili.com/toy/huaban/index.html) · [视频](https://www.bilibili.com/video/BV1k8W667EaZ/)。代码在 [src/island/skate/](src/island/skate/)。 | 替邮差送一天信：六封信、六位岛民，人不在原地等——问路，或者拨一拨岛上的钟等他出门。地平线是弯的，像一颗小星球。[在线玩](https://xiaodao.ai/play/walk/) · [B站 Toy](https://www.bilibili.com/toy/youchai/index.html) · [视频](https://www.bilibili.com/video/BV12TsB6EEav/)。代码在 [src/island/walk/](src/island/walk/)。 |

岛上住着 64 个人，每个人按自己的日程过一天（上班、买菜、上课、钓鱼、逛夜市）；首页右下角的钟可以拖、可以快进。邮差里找人、问路靠的就是这份日程：[crowd-plan.ts](src/island/crowd-plan.ts)。

## 跑起来

```bash
bun install        # 或 npm install
bun run dev        # http://localhost:4321
bun run build      # 产物在 dist/
```

需要 Node 20+。不需要任何密钥或环境变量。

## 换成你自己的内容

| 放什么 | 放哪里 |
|---|---|
| 文章（Markdown，开头写 title / summary / pubDate） | `src/content/posts/` |
| 文章里的图片 | `public/posts/<文章文件名>/images/` |
| 日报（一天一个 JSON） | `src/data/daily/` |
| B 站视频列表 | `src/data/videos.json`，封面在 `public/videos/` |
| 手册（每章一项，生成 `/handbook/<slug>/`） | `src/data/handbook.json`，领取页的二维码在 `public/handbook/` |
| 站点地址、关于页、图标 | `astro.config.mjs` 的 `site`、`src/pages/about.astro`、`public/` 下的图标 |
| 给 AI 爬虫看的站点说明 | `public/llms.txt` |

## 目录

| 路径 | 是什么 |
|---|---|
| `src/island/` | 3D 小岛：地形、海水着色器（`ocean-glsl.ts`）、鱼群、灯塔、昼夜、镜头 |
| `src/island/fishing.ts`、`fishing-gear.ts` | 码头钓鱼小游戏：甩竿、鱼影、咬钩、收进鱼桶；贝壳升级鱼线 / 鱼饵 / 手感（进度存在浏览器里） |
| `public/play/mosquito/` | 拍蚊子小游戏：单个 HTML，在 B站 Toy 里自动接排行榜 |
| `src/island/skate/` | 滑板环岛：路线、镜头、翅膀和龙、挑战计分（`bun run check:skate` 查路线） |
| `src/island/walk/` | 小岛邮差：走路、找路、弯曲地平线、问路和拨钟、送信（`bun run check:walk` 跑整套检查） |
| `src/island/crowd-plan.ts`、`crowd.ts` | 64 个岛民的日程和走路 |
| `src/pages/` | 页面：首页、文章、日报、专题、视频、归档 |
| `src/lib/topics.ts` | 专题：按标题和摘要里的关键词自动归类 |

## 许可

- **代码**：[MIT](LICENSE)，拿去改、拿去用都行。
- **不在 MIT 范围内**：我自己的头像、图标、视频封面、小岛宣传片及圣诞小岛的自制配乐录音和预览图（`public/` 下的媒体文件）版权归作者所有；用这套代码搭站时请换成你自己的。
