'use client';

import { useOptimistic, useState } from 'react';
import { formatDate } from '@/lib/format';
import type { Post } from '@/types';

interface MyPostsTableProps {
  posts: Post[];
  resolveAction: (id: number) => Promise<void>;
}

const getStatusLabel = (post: Post): { text: string; className: string } => {
  if (post.resolved) {
    return { text: 'Đã nhận lại', className: 'badge badge-resolved' };
  }
  switch (post.status) {
    case 'pending':
      return { text: 'Chờ duyệt', className: 'badge badge-pending' };
    case 'approved':
      return { text: 'Đang hiển thị', className: 'badge badge-approved' };
    case 'hidden':
      return { text: 'Đã ẩn', className: 'badge badge-hidden' };
  }
};

export function MyPostsTable({ posts, resolveAction }: MyPostsTableProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [optimisticPosts, markOptimisticResolved] = useOptimistic(
    posts,
    (currentPosts: Post[], resolvedId: number) =>
      currentPosts.map((post) =>
        post.id === resolvedId ? { ...post, resolved: true } : post,
      ),
  );

  if (optimisticPosts.length === 0) {
    return <p className="muted">Chưa có tin đăng nào.</p>;
  }

  return (
    <>
      {errorMessage && (
        <p role="alert" className="alert alert-error">
          {errorMessage}
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th>Tiêu đề</th>
            <th>Ngày</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {optimisticPosts.map((post) => {
            const badge = getStatusLabel(post);
            const canResolve = post.status === 'approved' && !post.resolved;

            const handleResolve = async () => {
              setErrorMessage(null);
              markOptimisticResolved(post.id);
              try {
                await resolveAction(post.id);
              } catch (error) {
                setErrorMessage(
                  error instanceof Error
                    ? error.message
                    : 'Không thể cập nhật trạng thái tin',
                );
              }
            };

            return (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>{formatDate(post.date)}</td>
                <td>
                  <span className={badge.className}>{badge.text}</span>
                </td>
                <td>
                  {canResolve && (
                    <form action={handleResolve}>
                      <button
                        type="submit"
                        className="btn btn-secondary btn-sm"
                      >
                        Đánh dấu đã nhận lại
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
