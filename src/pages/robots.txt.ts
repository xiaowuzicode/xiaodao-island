/** robots.txt：域名和站名取自 site.config.ts。 */
import { SITE } from '@/site.config';

export const GET = () => new Response(`# ${SITE.name} · ${new URL(SITE.url).host}：欢迎搜索引擎和 AI 检索抓取全部公开内容
User-agent: *
Allow: /
# 手册和配置包的下载文件不进索引，领取入口是 /handbook/
Disallow: /handbook/dl/

Sitemap: ${SITE.url}/sitemap-index.xml
`);
