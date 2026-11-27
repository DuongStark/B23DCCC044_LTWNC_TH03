'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { resolvePost, submitPost } from '@/lib/my-posts';
import { can } from '@/lib/permissions';
import {
  toPostInput,
  validatePost,
  type PostFormState,
} from '@/lib/post-validate';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export async function createPostAction(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const input = toPostInput(formData);
  const session = await auth();

  if (!session?.user?.email || !can(session.user.role, 'post:create')) {
    return {
      errors: {},
      values: input,
      message: 'Không có quyền',
    };
  }

  const errors = validatePost(input);
  if (Object.keys(errors).length > 0) {
    return {
      errors,
      values: input,
    };
  }

  let imageUrl: string | undefined;
  const rawFile = formData.get('image');
  if (rawFile instanceof File && rawFile.size > 0) {
    if (!rawFile.type.startsWith('image/') || rawFile.size > MAX_IMAGE_BYTES) {
      return {
        errors: {},
        values: input,
        message: 'Ảnh đính kèm không hợp lệ (chỉ nhận file ảnh tối đa 2MB)',
      };
    }
    const buffer = Buffer.from(await rawFile.arrayBuffer());
    imageUrl = `data:${rawFile.type};base64,${buffer.toString('base64')}`;
  }

  submitPost(session.user.email, input, imageUrl);
  revalidatePath('/my-posts');

  return {
    errors: {},
    values: {},
    message: 'Đã gửi tin, chờ kiểm duyệt',
    ok: true,
  };
}

export async function resolvePostAction(id: number): Promise<void> {
  const session = await auth();
  if (!session?.user?.email || !can(session.user.role, 'post:resolve')) {
    throw new Error('Không có quyền');
  }

  const result = resolvePost(session.user.email, id);
  if (result === 'ok') {
    revalidatePath('/my-posts');
    revalidatePath('/posts');
    revalidatePath('/');
    revalidatePath(`/posts/${id}`);
    revalidatePath('/sitemap.xml');
  }
}
