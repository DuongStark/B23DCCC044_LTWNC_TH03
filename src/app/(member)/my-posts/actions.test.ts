import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generatePosts } from '@/data/posts';
import { db } from '@/lib/db';

const mockAuth = vi.fn();
const mockRevalidatePath = vi.fn();

vi.mock('@/auth', () => ({
  auth: () => mockAuth(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: (path: string) => mockRevalidatePath(path),
}));

import { createPostAction } from './actions';

const createValidFormData = (): FormData => {
  const fd = new FormData();
  fd.set('title', 'Mất tai nghe không dây');
  fd.set('kind', 'Thất lạc');
  fd.set('category', 'Khác');
  fd.set('place', 'Thư viện');
  fd.set('date', '2026-11-10');
  fd.set('description', 'Mình để quên tai nghe màu trắng ở tầng 2 thư viện.');
  fd.set('contactType', 'Zalo');
  fd.set('contact', '0912345678');
  return fd;
};

beforeEach(() => {
  db.posts.splice(0, db.posts.length, ...generatePosts(36));
  db.nextPostId = 37;
  mockAuth.mockReset();
  mockRevalidatePath.mockReset();
});

describe('Server Action createPostAction', () => {
  it('cho phép member gửi tin hợp lệ thành công và làm mới /my-posts', async () => {
    mockAuth.mockResolvedValue({
      user: { email: 'sv01@ptit.edu.vn', role: 'member' },
    });

    const result = await createPostAction(
      { errors: {}, values: {} },
      createValidFormData(),
    );

    expect(result.ok).toBe(true);
    expect(result.message).toBe('Đã gửi tin, chờ kiểm duyệt');
    expect(result.values).toEqual({});
    expect(mockRevalidatePath).toHaveBeenCalledWith('/my-posts');
    expect(db.posts[0].title).toBe('Mất tai nghe không dây');
    expect(db.posts[0].status).toBe('pending');
  });

  it('từ chối admin đăng tin và trả thông báo Không có quyền cùng dữ liệu đã nhập', async () => {
    mockAuth.mockResolvedValue({
      user: { email: 'admin@ptit.edu.vn', role: 'admin' },
    });

    const result = await createPostAction(
      { errors: {}, values: {} },
      createValidFormData(),
    );

    expect(result.ok).toBeUndefined();
    expect(result.message).toBe('Không có quyền');
    expect(result.values.title).toBe('Mất tai nghe không dây');
    expect(mockRevalidatePath).not.toHaveBeenCalled();
    expect(db.posts).toHaveLength(36);
  });
});
