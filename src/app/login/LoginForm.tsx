'use client';

import { useActionState } from 'react';
import { loginAction, type LoginState } from './actions';

interface LoginFormProps {
  callbackUrl: string;
}

const INITIAL_STATE: LoginState = {};

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="form-grid" style={{ maxWidth: 420 }}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div className="form-field full-width">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="sv01@ptit.edu.vn"
        />
      </div>

      <div className="form-field full-width">
        <label htmlFor="password">Mật khẩu</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state.error && (
        <div className="form-field full-width">
          <p role="alert" className="alert alert-error">
            {state.error}
          </p>
        </div>
      )}

      <div className="form-field full-width">
        <button type="submit" className="btn" disabled={isPending}>
          {isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </div>
    </form>
  );
}
