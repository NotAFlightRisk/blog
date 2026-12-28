import { isoDate, readingTime } from '../../lib/format';
import { absolute, getPosts, isLoud, ogUrl, postUrl } from '../../lib/posts';

// every post but the quiet ones, newest first, for anything that wants a list (peng.ly, mostly)
export async function GET() {
  const posts = (await getPosts()).filter(isLoud).map((post) => ({
    slug: post.id,
    title: post.data.title,
    description: post.data.description,
    url: absolute(postUrl(post)),
    date: isoDate(post.data.date),
    updated: post.data.updated && isoDate(post.data.updated),
    tags: post.data.tags,
    readingMinutes: readingTime(post.body ?? ''),
    image: absolute(ogUrl(post)),
  }));
  return Response.json({ posts });
}
