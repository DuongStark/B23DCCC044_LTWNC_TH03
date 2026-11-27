import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/format';
import {
  formatCurrentTime,
  getPublicPostById,
  getPublicPosts,
} from '@/lib/posts';

export const revalidate = 30;

interface PostDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublicPosts();
  return posts.slice(0, 10).map((post) => ({
    id: String(post.id),
  }));
}

export async function generateMetadata({
  params,
}: PostDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  if (!post) {
    return {
      title: 'Không tìm thấy tin đăng',
    };
  }

  const pageTitle = `${post.title} – ${post.place}`;
  return {
    title: pageTitle,
    description: post.description,
    openGraph: {
      title: pageTitle,
      description: post.description,
    },
  };
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  if (!post) {
    notFound();
  }

  const updatedAt = formatCurrentTime();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Trang chủ',
        item: 'http://localhost:3000/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Tin đăng',
        item: 'http://localhost:3000/posts',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `http://localhost:3000/posts/${post.id}`,
      },
    ],
  };

  return (
    <article className="card">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <p className="muted">
        <Link href="/">Trang chủ</Link> / <Link href="/posts">Tin đăng</Link> /{' '}
        {post.title}
      </p>

      <h1>{post.title}</h1>

      <div className="detail-meta">
        <div>
          <strong>Loại tin:</strong> {post.kind}
        </div>
        <div>
          <strong>Danh mục:</strong> {post.category}
        </div>
        <div>
          <strong>Địa điểm:</strong> {post.place}
        </div>
        <div>
          <strong>Ngày:</strong> {formatDate(post.date)}
        </div>
        <div>
          <strong>Người đăng:</strong> {post.authorEmail}
        </div>
      </div>

      {post.imageUrl && (
        <div className="detail-image">
          <Image
            src={post.imageUrl}
            alt={post.title}
            width={480}
            height={320}
            unoptimized
          />
        </div>
      )}

      <div className="detail-description">{post.description}</div>

      <p className="muted">Cập nhật lúc: {updatedAt}</p>
    </article>
  );
}
