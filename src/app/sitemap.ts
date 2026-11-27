import type { MetadataRoute } from 'next';
import { getPublicPosts } from '@/lib/posts';

const BASE_URL = 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublicPosts();

  return [
    {
      url: `${BASE_URL}/`,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/posts`,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    ...posts.map((post) => ({
      url: `${BASE_URL}/posts/${post.id}`,
      lastModified: new Date(post.date),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
  ];
}
