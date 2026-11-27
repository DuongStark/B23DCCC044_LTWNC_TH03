import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { can } from '@/lib/permissions';
import { moderatePost } from './actions';

export const metadata: Metadata = {
  title: 'Kiểm duyệt tin đăng',
  robots: { index: false },
};

export default async function AdminPage() {
  const session = await auth();
  if (!can(session?.user?.role, 'post:moderate')) {
    redirect('/forbidden');
  }

  const pendingPosts = db.posts.filter((p) => p.status === 'pending');
  const approvedCount = db.posts.filter(
    (p) => p.status === 'approved' && !p.resolved,
  ).length;
  const hiddenCount = db.posts.filter((p) => p.status === 'hidden').length;

  return (
    <div className="card">
      <h1>Kiểm duyệt tin đăng</h1>
      <p className="stats-bar">
        Chờ duyệt: {pendingPosts.length} | Đang hiển thị: {approvedCount} | Đã
        ẩn: {hiddenCount}
      </p>

      {pendingPosts.length === 0 ? (
        <p className="muted">Không có tin nào đang chờ duyệt.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Ngày</th>
              <th>Email người đăng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pendingPosts.map((post) => (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>{formatDate(post.date)}</td>
                <td>{post.authorEmail}</td>
                <td>
                  <div className="actions-row">
                    <form action={moderatePost.bind(null, post.id, 'approved')}>
                      <button type="submit" className="btn btn-sm">
                        Duyệt
                      </button>
                    </form>
                    <form action={moderatePost.bind(null, post.id, 'hidden')}>
                      <button
                        type="submit"
                        className="btn btn-secondary btn-sm"
                      >
                        Ẩn
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
