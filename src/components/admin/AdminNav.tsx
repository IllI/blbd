'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const sections = [
  ['/admin', 'Overview'],
  ['/admin/accounts', 'Accounts & permissions'],
  ['/admin/newsletter', 'Updates & audiences'],
];

export function AdminNav() {
  const path = usePathname();
  return <nav className="row wrap" aria-label="Administration">
    {sections.map(([href,label]) =>
      <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
  </nav>;
}
