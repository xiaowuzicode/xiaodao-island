/**
 * Make it yours: edit this one file to turn the island into YOUR site.
 * 换成你的岛：站名、域名、简介、社交链接、开关都在这一个文件里。
 *
 * Not in this file / 不在这里的内容：
 *   posts 文章 → src/content/posts/        daily 日报 → src/data/daily/
 *   videos 视频 → src/data/videos.json     courses 课程 → src/island/videos.ts
 *   island cards 岛上卡片 → src/island/content.ts   icons 图标 → public/
 */
export interface SiteConfig {
  /** Production URL, no trailing slash. 线上域名，结尾不带斜杠。 */
  url: string;
  /** Site name shown in the header, titles, RSS and share cards. 站名。 */
  name: string;
  /** Small line under the name. 站名下面的小字。 */
  tagline: string;
  /** Homepage title suffix. 首页标题的后半句。 */
  headline: string;
  /** Homepage description prefix, followed by post / daily counts. 首页简介前半句，后面自动接文章和日报数量。 */
  intro: string;
  /** Default description for inner pages. 内页默认简介。 */
  description: string;
  /** Footer motto. 页脚一句话。 */
  motto: string;
  owner: {
    /** One-line role. 一句话身份。 */
    role: string;
    /** Used in search-engine structured data. 给搜索引擎看的作者介绍。 */
    seo: string;
    /** Island keeper card. 「岛主小屋」卡片上的介绍。 */
    card: string;
    /** About page paragraphs. 关于页的自我介绍，一项一段。 */
    about: string[];
    /** Why this site exists. 关于页「为什么有这个站」。 */
    why: string;
    /** Leave empty to hide. 留空就不显示。 */
    email: string;
  };
  /** Your main channel and the platform it lives on. 主要频道和所在平台。 */
  channel: { platform: string; name: string; url: string };
  /** WeChat official account; null hides every QR code. 公众号；填 null 就不显示任何二维码。 */
  wechat: { name: string; qr: string; personalQr: string | null } | null;
  /** Show the handbook in navigation and cards. 是否显示「手册」入口。 */
  handbook: boolean;
  /** Show the five author milestone plaques on the New Year island. 跨年岛上是否立原作者的 5 块年度路牌。 */
  milestones: boolean;
  /** Projects on the About page. 关于页「我做的东西」。 */
  works: { title: string; desc: string; href: string; go: string; external?: boolean }[];
}

export const SITE: SiteConfig = {
  url: 'https://xiaodao.ai',
  name: '小岛AI',
  tagline: 'AI 航行日志',
  headline: '一座记录 AI 实战的小岛',
  intro: '给大模型搭脚手架的工程师，记录一线实战、踩坑与判断。',
  description: '一个给 AI 搭脚手架的工程师，记录一线实战、踩坑与判断。',
  motto: '记录一线实战、踩坑与判断',
  owner: {
    role: 'AI Harness 工程师，在创业公司给大模型搭脚手架。',
    seo: 'AI Harness 工程师，在创业公司给大模型搭脚手架，记录一线实战、踩坑与判断。',
    card: '岛主是给大模型搭脚手架的工程师，写一线实战、踩坑与判断。想常来看看，就关注一下：公众号发文章，B 站放动画和课。',
    about: [
      '你好，我是「小岛AI」的作者，一名在创业公司做 AI Harness 的工程师。日常工作是给大模型搭「脚手架」，包括 agent 的工具链、评测、调度、上下文管理，这些让模型真正能把活干完的工程层。',
      '这个站是我公众号文章的开放网络存档。写的东西大体是一类：AI 行业里正在发生的事，从一个天天看模型在生产环境里怎么跑、怎么翻车的人的视角，聊聊它到底改变了什么。有实测，有踩坑，有判断，偶尔有冷水。',
    ],
    why: '平台上的内容只有使用权，没有主权。这里是主副本，公众号是分发渠道。顺便，开放的网页才能被搜索引擎和 AI 检索到，微信生态里的文章不能。',
    email: 'aigc0520@163.com',
  },
  channel: { platform: 'B 站', name: '小岛Lab', url: 'https://space.bilibili.com/108463642' },
  wechat: { name: '小岛AI', qr: '/island/wechat-qr.jpg', personalQr: '/handbook/wechat-personal.jpg' },
  handbook: true,
  milestones: true,
  works: [
    { title: 'Claude Code 实战手册 v2', desc: '18 章、5 起真实事故复盘，附一个能直接解压进仓库的配置包。免费领。', href: '/handbook/', go: '去领 →' },
    { title: 'pdd.bot', desc: '把给 agent 的要求写成规则文件、skill 和模板。17 个模板可以直接复制。', href: 'https://pdd.bot/zh/', go: '打开 ↗', external: true },
    { title: 'B 站 · 小岛Lab', desc: '手绘动画讲大模型，还有代码实验与四门课。', href: 'https://space.bilibili.com/108463642', go: '去看 ↗', external: true },
    { title: '这座 3D 小岛', desc: '首页那座岛，能钓鱼、滑板、拍蚊子。代码开源。', href: 'https://github.com/xiaowuzicode/xiaodao-island', go: '看代码 ↗', external: true },
  ],
};
