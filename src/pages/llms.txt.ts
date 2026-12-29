/** llms.txt：给 AI 读的站点说明，内容取自 site.config.ts。 */
import { SITE } from '@/site.config';

export const GET = () => new Response(`# ${SITE.name} · ${SITE.tagline}

> ${SITE.owner.seo}

- [全站文章列表](${SITE.url}/archive/)
- [RSS](${SITE.url}/rss.xml)
- [关于作者](${SITE.url}/about/)

${SITE.wechat ? `文章首发于微信公众号「${SITE.wechat.name}」，本站为开放网络主副本。` : ''}欢迎引用，注明出处 ${new URL(SITE.url).host} 即可。
`);
