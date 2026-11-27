import { beforeEach, describe, expect, it } from 'vitest';
import { generatePosts } from '@/data/posts';
import { db } from '@/lib/db';
import { listMine, parseStatus, resolvePost, submitPost } from './my-posts';

beforeEach(() => {
  db.posts.splice(0, db.posts.length, ...generatePosts(36));
  db.nextPostId = 37;
});

describe('Nghiệp vụ tin đăng của tôi (my-posts)', () => {
  it('listMine phân trang và lọc đúng theo người đăng và trạng thái', () => {
    const firstPage = listMine('sv01@ptit.edu.vn');
    expect(firstPage.total).toBe(27);
    expect(firstPage.items).toHaveLength(8);
    expect(firstPage.nextCursor).toBe(8);

    const lastPage = listMine('sv01@ptit.edu.vn', undefined, 24, 8);
    expect(lastPage.items).toHaveLength(3);
    expect(lastPage.nextCursor).toBeNull();

    const pendingOnly = listMine('sv01@ptit.edu.vn', 'pending');
    expect(pendingOnly.total).toBe(3);
    expect(pendingOnly.items).toHaveLength(3);
    expect(pendingOnly.nextCursor).toBeNull();

    const sv02Posts = listMine('sv02@ptit.edu.vn');
    expect(sv02Posts.total).toBe(9);
  });

  it('parseStatus chỉ chấp nhận pending, approved, hidden và bỏ qua giá trị khác', () => {
    expect(parseStatus('pending')).toBe('pending');
    expect(parseStatus('approved')).toBe('approved');
    expect(parseStatus('hidden')).toBe('hidden');
    expect(parseStatus('invalid')).toBeUndefined();
    expect(parseStatus(undefined)).toBeUndefined();
  });

  it('submitPost tạo tin trạng thái pending, ghép liên hệ vào cuối mô tả và đưa lên đầu mảng', () => {
    const created = submitPost('sv01@ptit.edu.vn', {
      title: 'Mất tai nghe không dây',
      kind: 'Thất lạc',
      category: 'Khác',
      place: 'Thư viện',
      date: '2026-11-10',
      description: 'Mình để quên hộp tai nghe ở bàn học tầng 2 thư viện.',
      contactType: 'Zalo',
      contact: '0912345678',
    });

    expect(created.id).toBe(37);
    expect(created.status).toBe('pending');
    expect(created.resolved).toBe(false);
    expect(created.description).toContain('\nLiên hệ: Zalo 0912345678');
    expect(db.posts[0]).toBe(created);
  });

  it('resolvePost trả đúng trạng thái not-found, forbidden, not-approved và ok', () => {
    expect(resolvePost('sv01@ptit.edu.vn', 999)).toBe('not-found');
    expect(resolvePost('sv02@ptit.edu.vn', 2)).toBe('forbidden');
    expect(resolvePost('sv02@ptit.edu.vn', 5)).toBe('not-approved');

    expect(resolvePost('sv01@ptit.edu.vn', 2)).toBe('ok');
    const post2 = db.posts.find((p) => p.id === 2);
    expect(post2?.resolved).toBe(true);
  });
});
