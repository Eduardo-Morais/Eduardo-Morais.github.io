import { getCollection, type CollectionEntry } from 'astro:content';
import { localeMeta, type Locale } from '../i18n/ui';

export type BlogPost = CollectionEntry<'blog'>;

export interface TagInfo {
  slug: string;
  label: string;
  count: number;
}

export function getPostLocale(post: BlogPost): Locale {
  if (post.id.startsWith('pt-br/')) return 'pt-br';
  return 'en';
}

export function getPostSlug(post: BlogPost): string {
  return post.id.replace(/^(en|pt-br)\//, '');
}

export function getPostUrl(post: BlogPost): string {
  const locale = getPostLocale(post);
  const slug = getPostSlug(post);
  return locale === 'pt-br' ? `/pt-br/blog/${slug}/` : `/blog/${slug}/`;
}

export async function getPublishedPosts(locale?: Locale): Promise<BlogPost[]> {
  const posts = await getCollection('blog');
  return posts
    .filter((post) => (locale ? getPostLocale(post) === locale : true))
    .filter((post) => (import.meta.env.PROD ? !post.data.draft : true))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(localeMeta[locale].intlLocale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function estimateReadingTime(body?: string): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugifyTag(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAllTags(posts: BlogPost[]): TagInfo[] {
  const map = new Map<string, TagInfo>();

  for (const post of posts) {
    for (const rawTag of post.data.tags) {
      const slug = slugifyTag(rawTag);
      if (!slug) continue;
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { slug, label: rawTag, count: 1 });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label, 'en');
  });
}
