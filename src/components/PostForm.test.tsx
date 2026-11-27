import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PostFormState } from '@/lib/post-validate';
import { PostForm } from './PostForm';

describe('Component PostForm', () => {
  it('hiển thị lỗi trả về từ action ngay dưới đúng từng ô nhập liệu', async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn<
      (prev: PostFormState, formData: FormData) => Promise<PostFormState>
    >(async () => ({
      errors: {
        title: 'Tiêu đề tối thiểu 5 ký tự',
        kind: 'Hãy chọn loại tin',
        category: 'Hãy chọn danh mục',
        place: 'Hãy chọn địa điểm',
        date: 'Hãy chọn ngày',
        description: 'Mô tả tối thiểu 20 ký tự',
        contact: 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0',
      },
      values: {},
    }));

    render(<PostForm action={mockAction} />);
    await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts).toHaveLength(7);
    });

    const titleField = screen.getByLabelText('Tiêu đề').closest('.form-field');
    expect(titleField).toHaveTextContent('Tiêu đề tối thiểu 5 ký tự');

    const contactField = screen
      .getByLabelText('Thông tin liên hệ')
      .closest('.form-field');
    expect(contactField).toHaveTextContent(
      'Số Zalo gồm 10 chữ số, bắt đầu bằng 0',
    );
  });

  it('gọi action 1 lần với đúng FormData khi người dùng điền hợp lệ', async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn<
      (prev: PostFormState, formData: FormData) => Promise<PostFormState>
    >(async () => ({
      errors: {},
      values: {},
      message: 'Đã gửi tin, chờ kiểm duyệt',
      ok: true,
    }));

    render(<PostForm action={mockAction} />);

    await user.type(screen.getByLabelText('Tiêu đề'), 'Mất điện thoại iPhone');
    await user.selectOptions(screen.getByLabelText('Loại tin'), 'Thất lạc');
    await user.selectOptions(screen.getByLabelText('Danh mục'), 'Điện thoại');
    await user.selectOptions(screen.getByLabelText('Địa điểm'), 'Thư viện');
    await user.type(screen.getByLabelText('Ngày'), '2020-01-01');
    await user.type(
      screen.getByLabelText('Mô tả'),
      'Mình làm rơi điện thoại màu đen ở khu vực bàn đọc tầng 2.',
    );
    await user.selectOptions(screen.getByLabelText('Loại liên hệ'), 'Email');
    await user.type(
      screen.getByLabelText('Thông tin liên hệ'),
      'sv01@ptit.edu.vn',
    );

    await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalledTimes(1);
    });

    const submittedFormData = mockAction.mock.calls[0][1];
    expect(submittedFormData.get('kind')).toBe('Thất lạc');
    expect(submittedFormData.get('contactType')).toBe('Email');
    expect(submittedFormData.get('contact')).toBe('sv01@ptit.edu.vn');
    expect(
      await screen.findByText('Đã gửi tin, chờ kiểm duyệt'),
    ).toBeInTheDocument();
  });

  it('hiển thị thông báo lỗi chung và giữ nguyên tiêu đề đã nhập khi không có quyền', async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn<
      (prev: PostFormState, formData: FormData) => Promise<PostFormState>
    >(async (_prev, formData) => ({
      errors: {},
      values: {
        title: String(formData.get('title') ?? ''),
        contactType: String(formData.get('contactType') ?? 'Zalo'),
      },
      message: 'Không có quyền',
    }));

    render(<PostForm action={mockAction} />);

    await user.type(screen.getByLabelText('Tiêu đề'), 'Mất chìa khóa xe máy');
    await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

    expect(await screen.findByText('Không có quyền')).toBeInTheDocument();
    expect(screen.getByLabelText('Tiêu đề')).toHaveValue(
      'Mất chìa khóa xe máy',
    );
  });

  it('mặc định chọn Loại liên hệ là Zalo', () => {
    const mockAction = vi.fn<
      (prev: PostFormState, formData: FormData) => Promise<PostFormState>
    >(async () => ({ errors: {}, values: {} }));

    render(<PostForm action={mockAction} />);
    expect(screen.getByLabelText('Loại liên hệ')).toHaveValue('Zalo');
  });
});
