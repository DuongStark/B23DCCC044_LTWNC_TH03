import { ImageResponse } from 'next/og';
import { formatDate } from '@/lib/format';
import { getPublicPostById } from '@/lib/posts';

export const alt = 'PTIT Found – Chi tiết tin đăng';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface OgImageProps {
  params: Promise<{ id: string }>;
}

export default async function OpenGraphImage({ params }: OgImageProps) {
  const { id } = await params;
  const post = await getPublicPostById(Number(id));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 30,
            fontWeight: 700,
            opacity: 0.9,
          }}
        >
          PTIT Found – Tìm đồ thất lạc
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', fontSize: 60, fontWeight: 700 }}>
            {post ? post.title : 'Không tìm thấy tin đăng'}
          </div>
          {post && (
            <div style={{ display: 'flex', fontSize: 32, opacity: 0.92 }}>
              {`${post.kind} · ${post.place} · ${formatDate(post.date)}`}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', fontSize: 24, opacity: 0.8 }}>
          http://localhost:3000
        </div>
      </div>
    ),
    { ...size },
  );
}
