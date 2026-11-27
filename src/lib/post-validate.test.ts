import { describe, expect, it } from 'vitest';
import {
  toPostInput,
  validatePost,
  type PostInput,
} from './post-validate';

const validInput: PostInput = {
  title: 'Mất tai nghe không dây',
  kind: 'Thất lạc',
  category: 'Khác',
  place: 'Thư viện',
  date: '2026-11-10',
  description: 'Mình để quên hộp tai nghe màu trắng ở bàn học tầng 2 thư viện.',
  contactType: 'Zalo',
  contact: '0912345678',
};

describe('Kiểm tra dữ liệu tin đăng (post-validate)', () => {
  it('trả về object rỗng khi dữ liệu tin hợp lệ', () => {
    expect(validatePost(validInput)).toEqual({});
  });

  it('báo đủ lỗi các trường bắt buộc khi gửi form trống', () => {
    const empty = toPostInput({});
    const errors = validatePost(empty);

    expect(errors).toEqual({
      title: 'Tiêu đề tối thiểu 5 ký tự',
      kind: 'Hãy chọn loại tin',
      category: 'Hãy chọn danh mục',
      place: 'Hãy chọn địa điểm',
      date: 'Hãy chọn ngày',
      description: 'Mô tả tối thiểu 20 ký tự',
      contact: 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0',
    });
  });

  it('báo lỗi khi ngày nằm ở tương lai', () => {
    const errors = validatePost({ ...validInput, date: '2099-12-31' });
    expect(errors.date).toBe('Ngày không được ở tương lai');
  });

  it('báo lỗi khi tiêu đề dưới 5 ký tự sau khi trim hoặc vượt quá 80 ký tự', () => {
    const shortErrors = validatePost({ ...validInput, title: '  abcd  ' });
    expect(shortErrors.title).toBe('Tiêu đề tối thiểu 5 ký tự');

    const longErrors = validatePost({ ...validInput, title: 'a'.repeat(81) });
    expect(longErrors.title).toBe('Tiêu đề tối đa 80 ký tự');
  });

  it('báo lỗi khi loại tin không nằm trong danh sách cho phép', () => {
    const errors = validatePost({ ...validInput, kind: 'Mua bán' });
    expect(errors.kind).toBe('Hãy chọn loại tin');
  });

  it('kiểm tra đúng định dạng liên hệ Email khi sai và khi đúng', () => {
    const invalidEmail = validatePost({
      ...validInput,
      contactType: 'Email',
      contact: 'abc',
    });
    expect(invalidEmail.contact).toBe('Email không hợp lệ');

    const validEmail = validatePost({
      ...validInput,
      contactType: 'Email',
      contact: 'sv01@ptit.edu.vn',
    });
    expect(validEmail).toEqual({});
  });

  it('báo lỗi khi liên hệ SĐT thiếu chữ số và chấp nhận khi đủ 10 số bắt đầu bằng 0', () => {
    const invalidPhone = validatePost({
      ...validInput,
      contactType: 'SĐT',
      contact: '09123',
    });
    expect(invalidPhone.contact).toBe(
      'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0',
    );

    const validPhone = validatePost({
      ...validInput,
      contactType: 'SĐT',
      contact: '0987654321',
    });
    expect(validPhone).toEqual({});
  });

  it('báo lỗi khi loại liên hệ không hợp lệ', () => {
    const errors = validatePost({
      ...validInput,
      contactType: 'Telegram',
      contact: '@user',
    });
    expect(errors.contact).toBe('Hãy chọn loại liên hệ');
  });

  it('chuyển đổi FormData sang PostInput và mặc định contactType là Zalo khi thiếu', () => {
    const fd = new FormData();
    fd.set('title', 'Nhặt được ví da');
    const parsed = toPostInput(fd);

    expect(parsed.title).toBe('Nhặt được ví da');
    expect(parsed.contactType).toBe('Zalo');
    expect(parsed.description).toBe('');
  });
});
