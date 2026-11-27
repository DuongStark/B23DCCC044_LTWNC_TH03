import Link from 'next/link';

export default function PostNotFound() {
  return (
    <div className="card">
      <h1>Không tìm thấy tin đăng</h1>
      <p className="muted">
        Tin đăng bạn tìm không tồn tại, đang chờ duyệt hoặc đã được nhận lại.
      </p>
      <Link href="/posts" className="btn">
        Quay lại danh sách tin
      </Link>
    </div>
  );
}
