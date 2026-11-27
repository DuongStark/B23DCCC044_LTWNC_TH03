import { db } from '@/lib/db';
import type { PostInput } from '@/lib/post-validate';
import type { Category, Kind, Place, Post, PostStatus } from '@/types';

const VALID_STATUSES: ReadonlySet<PostStatus> = new Set([
  'pending',
  'approved',
  'hidden',
]);

export const parseStatus = (
  v: string | string[] | undefined,
): PostStatus | undefined => {
  const raw = Array.isArray(v) ? v[0] : v;
  if (!raw) return undefined;
  return VALID_STATUSES.has(raw as PostStatus)
    ? (raw as PostStatus)
    : undefined;
};

export interface ListMineResult {
  items: Post[];
  nextCursor: number | null;
  total: number;
}

export const listMine = (
  email: string,
  status?: PostStatus,
  cursor = 0,
  size = 8,
): ListMineResult => {
  const filtered = db.posts.filter(
    (post) =>
      post.authorEmail === email && (!status || post.status === status),
  );
  const total = filtered.length;
  const safeCursor = Math.max(0, cursor);
  const safeSize = Math.max(1, size);
  const items = filtered.slice(safeCursor, safeCursor + safeSize);
  const nextCursor =
    safeCursor + items.length < total ? safeCursor + items.length : null;

  return { items, nextCursor, total };
};

export const submitPost = (
  email: string,
  input: PostInput,
  imageUrl?: string,
): Post => {
  const post: Post = {
    id: db.nextPostId++,
    title: input.title.trim(),
    kind: input.kind as Kind,
    category: input.category as Category,
    place: input.place as Place,
    date: input.date.trim(),
    description: `${input.description.trim()}\nLiên hệ: ${input.contactType} ${input.contact.trim()}`,
    authorEmail: email,
    status: 'pending',
    resolved: false,
    ...(imageUrl ? { imageUrl } : {}),
  };

  db.posts.unshift(post);
  return post;
};

export type ResolveResult = 'not-found' | 'forbidden' | 'not-approved' | 'ok';

export const resolvePost = (email: string, id: number): ResolveResult => {
  const post = db.posts.find((p) => p.id === id);
  if (!post) return 'not-found';
  if (post.authorEmail !== email) return 'forbidden';
  if (post.status !== 'approved') return 'not-approved';

  post.resolved = true;
  return 'ok';
};
