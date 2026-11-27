'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export function Header() {
  const { data: session, status } = useSession();
  const user = session?.user;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand">
          PTIT Found
        </Link>

        <nav className="nav-links" aria-label="Điều hướng chính">
          <Link href="/">Trang chủ</Link>
          <Link href="/posts">Tin đăng</Link>

          {user && <Link href="/my-posts">Tin của tôi</Link>}
          {user?.role === 'admin' && <Link href="/admin">Quản trị</Link>}
        </nav>

        <div className="nav-user">
          {status === 'loading' ? null : user ? (
            <>
              <span>
                Xin chào, {user.name} ({user.role})
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-sm">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
