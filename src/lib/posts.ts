import { KINDS, PLACES } from '@/data/posts';
import { db } from '@/lib/db';
import type { Kind, Place, Post } from '@/types';

export type SortOption = 'date-desc' | 'date-asc';

export interface PostFilter {
  q?: string;
  kind?: Kind;
  place?: Place;
  sort?: SortOption;
}

export interface RawSearchParams {
  [key: string]: string | string[] | undefined;
}

const firstParam = (value: string | string[] | undefined): string => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return '';
};

export const parsePostQuery = (raw: RawSearchParams): PostFilter => {
  const q = firstParam(raw.q).trim();
  const rawKind = firstParam(raw.kind).trim();
  const rawPlace = firstParam(raw.place).trim();
  const rawSort = firstParam(raw.sort).trim();

  const kind = KINDS.find((k) => k === rawKind);
  const place = PLACES.find((p) => p === rawPlace);
  const sort: SortOption | undefined =
    rawSort === 'date-desc' || rawSort === 'date-asc' ? rawSort : undefined;

  return {
    q: q || undefined,
    kind,
    place,
    sort,
  };
};

export const isPublicPost = (post: Post): boolean =>
  post.status === 'approved' && !post.resolved;

export const getPublicPosts = async (
  filter: PostFilter = {},
): Promise<Post[]> => {
  await new Promise((r) => setTimeout(r, 600));

  let result = db.posts.filter(isPublicPost);

  if (filter.q) {
    const keyword = filter.q.toLowerCase();
    result = result.filter((post) =>
      post.title.toLowerCase().includes(keyword),
    );
  }

  if (filter.kind) {
    result = result.filter((post) => post.kind === filter.kind);
  }

  if (filter.place) {
    result = result.filter((post) => post.place === filter.place);
  }

  if (filter.sort === 'date-desc') {
    return [...result].sort((a, b) => b.date.localeCompare(a.date));
  }

  if (filter.sort === 'date-asc') {
    return [...result].sort((a, b) => a.date.localeCompare(b.date));
  }

  return [...result];
};

export const getPublicPostById = async (
  id: number,
): Promise<Post | undefined> => {
  if (!Number.isInteger(id) || id <= 0) return undefined;
  const post = db.posts.find((p) => p.id === id);
  if (!post || !isPublicPost(post)) return undefined;
  return post;
};

export const formatCurrentTime = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};
