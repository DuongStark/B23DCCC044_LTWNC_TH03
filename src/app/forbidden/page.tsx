import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Không có quyền truy cập',
  robots: { index: false },
};

export default function ForbiddenPage() {
  return (
    <div className="card">
      <h1>Không có quyền truy cập</h1>
      <p>Bạn không có quyền truy cập trang này</p>
      <Link href="/" className="btn">
        Về trang chủ
      </Link>
    </div>
  );
}
