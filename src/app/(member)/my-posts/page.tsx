import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { MyPostsTable } from '@/components/MyPostsTable';
import { PostForm } from '@/components/PostForm';
import { listMine, parseStatus } from '@/lib/my-posts';
import { createPostAction, resolvePostAction } from './actions';

export const metadata: Metadata = {
  title: 'Tin đăng của tôi',
  robots: { index: false },
};

interface MyPostsPageProps {
  searchParams: Promise<{
    status?: string | string[];
    limit?: string | string[];
  }>;
}

const parseLimit = (raw: string | string[] | undefined): number => {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const parsed = Number(str);
  if (!Number.isInteger(parsed) || parsed < 1) return 8;
  return parsed;
};

export default async function MyPostsPage({ searchParams }: MyPostsPageProps) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect('/login?callbackUrl=%2Fmy-posts');
  }

  const params = await searchParams;
  const status = parseStatus(params.status);
  const limit = parseLimit(params.limit);

  const { items, nextCursor, total } = listMine(
    session.user.email,
    status,
    0,
    limit,
  );

  const loadMoreParams = new URLSearchParams();
  if (status) {
    loadMoreParams.set('status', status);
  }
  loadMoreParams.set('limit', String(limit + 8));
  const loadMoreHref = `/my-posts?${loadMoreParams.toString()}`;

  return (
    <>
      <div className="card">
        <h1>Tin đăng của tôi</h1>
        <h2>Đăng tin mới</h2>
        <PostForm action={createPostAction} />
      </div>

      <div className="card">
        <h2>Danh sách tin đã đăng</h2>

        <form
          key={status ?? 'all'}
          method="get"
          action="/my-posts"
          className="filter-form"
        >
          <div className="form-field">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" defaultValue={status ?? ''}>
              <option value="">Tất cả</option>
              <option value="pending">Chờ duyệt</option>
              <option value="approved">Đang hiển thị</option>
              <option value="hidden">Đã ẩn</option>
            </select>
          </div>
          <button type="submit" className="btn">
            Lọc
          </button>
        </form>

        <p className="stats-bar">
          {`Hiển thị ${items.length} / ${total} tin`}
        </p>

        <MyPostsTable posts={items} resolveAction={resolvePostAction} />

        <div style={{ marginTop: '1rem' }}>
          {nextCursor !== null ? (
            <Link href={loadMoreHref} className="btn btn-secondary">
              Xem thêm
            </Link>
          ) : (
            <p className="muted">Đã hiển thị hết tin</p>
          )}
        </div>
      </div>
    </>
  );
}
