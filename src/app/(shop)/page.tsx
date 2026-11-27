import Link from 'next/link';
import { getPublicPosts } from '@/lib/posts';

export default async function HomePage() {
  const posts = await getPublicPosts();

  return (
    <div className="card">
      <h1>PTIT Found – Tìm đồ thất lạc</h1>
      <p>
        Cổng thông tin tìm đồ thất lạc và nhặt được dành cho sinh viên, giảng
        viên Học viện Công nghệ Bưu chính Viễn thông.
      </p>
      <p className="stats-bar">{`${posts.length} tin đang hiển thị`}</p>
      <Link href="/posts" className="btn">
        Xem tất cả tin
      </Link>
    </div>
  );
}
