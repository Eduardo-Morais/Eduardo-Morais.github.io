import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_TITLE } from '../../consts';
import { localeMeta, ui } from '../../i18n/ui';
import { getPostUrl, getPublishedPosts } from '../../lib/posts';

export async function GET(context: APIContext) {
  const locale = 'pt-br';
  const posts = await getPublishedPosts(locale);

  return rss({
    title: `${SITE_TITLE} (PT-BR)`,
    description: ui[locale].siteDescription,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: getPostUrl(post),
    })),
    customData: `<language>${localeMeta[locale].rssLanguage}</language>`,
  });
}
