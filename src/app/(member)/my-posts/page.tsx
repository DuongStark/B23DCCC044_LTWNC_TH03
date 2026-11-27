import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';

export const metadata: Metadata = {
  title: 'Tin đăng của tôi',
  robots: { index: false },
};

export default async function MyPostsPlaceholderPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login?callbackUrl=%2Fmy-posts');
  }

  return (
    <div className="card">
      <h1>Tin đăng của tôi</h1>
      <p className="muted">Đang hoàn thiện ở Phần 3.</p>
    </div>
  );
}
