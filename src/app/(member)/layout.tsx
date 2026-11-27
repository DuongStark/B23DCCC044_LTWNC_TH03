import type { ReactNode } from 'react';

export default function MemberLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <section>
      <div className="member-banner">Khu vực thành viên</div>
      {children}
    </section>
  );
}
