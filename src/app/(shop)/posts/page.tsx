import Link from 'next/link';
import { KINDS, PLACES } from '@/data/posts';
import { formatDate } from '@/lib/format';
import {
  formatCurrentTime,
  getPublicPosts,
  parsePostQuery,
  type RawSearchParams,
} from '@/lib/posts';

interface PostsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const rawParams = await searchParams;
  const query = parsePostQuery(rawParams);
  const posts = await getPublicPosts(query);
  const renderedAt = formatCurrentTime();
  const formKey = `${query.q ?? ''}|${query.kind ?? ''}|${query.place ?? ''}|${query.sort ?? ''}`;

  return (
    <div className="card">
      <h1>Tin đăng</h1>

      <form
        key={formKey}
        method="get"
        action="/posts"
        className="filter-form"
      >
        <div className="form-field">
          <label htmlFor="q">Tìm kiếm</label>
          <input
            id="q"
            name="q"
            type="text"
            placeholder="Nhập từ khóa tiêu đề..."
            defaultValue={query.q ?? ''}
          />
        </div>

        <div className="form-field">
          <label htmlFor="kind">Loại tin</label>
          <select id="kind" name="kind" defaultValue={query.kind ?? ''}>
            <option value="">Tất cả</option>
            {KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="place">Địa điểm</label>
          <select id="place" name="place" defaultValue={query.place ?? ''}>
            <option value="">Tất cả</option>
            {PLACES.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="sort">Sắp xếp</label>
          <select id="sort" name="sort" defaultValue={query.sort ?? ''}>
            <option value="">Mặc định</option>
            <option value="date-desc">Mới nhất</option>
            <option value="date-asc">Cũ nhất</option>
          </select>
        </div>

        <button type="submit" className="btn">
          Lọc
        </button>
      </form>

      <p className="stats-bar">{`Có ${posts.length} tin đang hiển thị`}</p>
      <p className="muted">{`Render lúc: ${renderedAt}`}</p>

      {posts.length === 0 ? (
        <p>Không có tin nào phù hợp</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Loại tin</th>
              <th>Địa điểm</th>
              <th>Ngày</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <Link href={`/posts/${post.id}`}>{post.title}</Link>
                </td>
                <td>
                  <span
                    className={
                      post.kind === 'Thất lạc'
                        ? 'badge badge-lost'
                        : 'badge badge-found'
                    }
                  >
                    {post.kind}
                  </span>
                </td>
                <td>{post.place}</td>
                <td>{formatDate(post.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
