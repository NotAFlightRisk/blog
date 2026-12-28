import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '../site';
import { formatDate } from './format';
import { plainMarkdown } from './plain';

export type Post = CollectionEntry<'posts'>;

// drafts only ever turn up on the dev server
export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const isLoud = (post: Post) => !post.data.quiet;

export const postUrl = (post: Post) => `/${post.id}/`;
export const rawUrl = (post: Post) => `/${post.id}.md`;
export const pdfUrl = (post: Post) => `/${post.id}.pdf`;
// a post's own share card at posts/<slug>/og.png, when it has one the right size
const cards = import.meta.glob<ImageMetadata>('/posts/*/og.png', {
  import: 'default',
  eager: true,
});
export function cardOf(post: Post) {
  const card = cards[`/posts/${post.id}/og.png`];
  return card?.width === 1200 && card.height === 630 ? card : undefined;
}
// or the drawn one when it hasn't
export const ogUrl = (post: Post) => cardOf(post)?.src ?? `/${post.id}/og.png`;
export const chartUrl = (post: Post, chart: number) => `/${post.id}/charts/${chart}.png`;
export const tagUrl = (tag: string) => `/tags/${tag}/`;
export const absolute = (path: string) => new URL(path, site.url).href;

export function byTag(posts: Post[]) {
  const tags = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.data.tags) tags.set(tag, [...(tags.get(tag) ?? []), post]);
  }
  return [...tags].sort(
    ([a, aPosts], [b, bPosts]) => bPosts.length - aPosts.length || a.localeCompare(b),
  );
}

// the post as plain Markdown, with its charts as pictures and its files loaded from the repo
export function markdownOf(post: Post) {
  const { title, description, date, tags } = post.data;
  const files = `${site.repo.replace('github.com', 'raw.githubusercontent.com')}/main/posts/${post.id}/`;
  const body = plainMarkdown(post.body ?? '', files, (chart) => absolute(chartUrl(post, chart)));
  const meta = `${formatDate(date)} · ${tags.map((tag) => `#${tag}`).join(' ')}`;
  return `# ${title}\n\n> ${description}\n\n${meta} · ${absolute(postUrl(post))}\n\n${body}\n`;
}
