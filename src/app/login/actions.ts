'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

export interface LoginState {
  error?: string;
}

const getSafeCallbackUrl = (raw: FormDataEntryValue | null): string => {
  if (typeof raw !== 'string') return '/my-posts';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '/my-posts';
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const callbackUrl = getSafeCallbackUrl(formData.get('callbackUrl'));

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Email hoặc mật khẩu không đúng' };
    }
    throw error;
  }
}
