'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Profile } from '@/lib/types';
import { canViewDirectory, tierConfig } from '@/lib/tiers';
import { createClient } from '@/lib/supabase/client';
import { displayNameOf } from '@/lib/utils';
import { SITE_URL } from '@/lib/env';
import { Avatar } from '@/components/ui/Avatar';
import { TierBadge } from '@/components/ui/Badge';

interface NavItem {
  href: string;
  label: string;
  icon: string;
  /** Rendered greyed-out with a lock when the tier doesn't include it. */
  locked?: boolean;
}

export function PortalShell({
  profile,
  email,
  children,
  roundDashboard = false,
  logoutHref = '/login',
}: {
  profile: Profile | null;
  email: string;
  children: React.ReactNode;
  roundDashboard?: boolean;
  logoutHref?: string;
}) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  // Close the drawer on navigation so it doesn't linger over the new page.
  useEffect(() => setNavOpen(false), [pathname]);

  const name = displayNameOf(profile);

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: '◈' },
    { href: '/blog', label: 'Blog', icon: '✎' },
    { href: '/goals', label: 'Goals', icon: '✹' },
    { href: '/profile', label: 'Profile', icon: '◉' },
    {
      href: '/community',
      label: 'Community',
      icon: '❋',
      locked: !canViewDirectory(profile?.membership_tier),
    },
    { href: '/settings', label: 'Settings', icon: '⚙' },
  ];

  if (profile?.is_admin) {
    items.push({ href: '/admin', label: 'Administration', icon: '⚙' });
    items.push({ href: '/admin/newsletter', label: 'Newsletter', icon: '✉' });
  }

  if (pathname === '/dashboard' && roundDashboard && profile) {
    return <>{children}</>;
  }

  if (roundDashboard) {
    const plan = tierConfig(profile?.membership_tier);
    const links = <>
      <Link href="/dashboard">Your ten</Link>
      <Link href="/blog" aria-current={pathname.startsWith('/blog') ? 'page' : undefined}>Journal</Link>
      <Link href="/community" aria-current={pathname === '/community' ? 'page' : undefined}>Circle</Link>
    </>;
    return <div className="member-space" data-area={pathname.split('/')[1]}>
      <div className="r3 member-top">
        <header className="r-nav">
          <nav className="r-links" aria-label="Member portal">{links}</nav>
          <details className="r-menu" key={pathname}><summary aria-label="Navigation">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/round3/bfdf13170612265f.svg" alt=""/>
          </summary><nav>{links}<Link href="/goals">Goals</Link><Link href="/checkout">Membership</Link>
            {profile?.is_admin && <Link href="/admin">Administration</Link>}</nav></details>
          <a href={SITE_URL} aria-label="BLBD home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="r-logo" src="/round3/3a2fe71a41586977.png" alt="BLBD"/>
          </a>
          <div className="r-actions">
            <Link className="r-pill r-yellow" href="/checkout">{plan.name} plan</Link>
            <UserMenu key={pathname} name={name} email={email} avatarUrl={profile?.avatar_url}
              logoutHref={logoutHref} round admin={profile?.is_admin}/>
          </div>
        </header>
      </div>
      <main className="member-main">{children}</main>
      <div className="r3 member-bottom"><footer className="r-footer">
        <div><Link href="/settings">Settings</Link><Link href="/profile">Profile</Link><span>© BLBD 2026</span></div>
        <nav>{profile?.is_admin && <Link href="/admin">Administration</Link>}<a href={SITE_URL}>Back to BLBD</a></nav>
      </footer></div>
    </div>;
  }

  return (
    <div className="portal">
      {navOpen && <div className="portal-scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />}

      <nav className="portal-nav" data-open={navOpen} aria-label="Member portal">
        <div className="portal-nav__brand">
          BLBD
          <span>Member portal</span>
        </div>

        <div className="portal-nav__list">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`portal-nav__link${item.locked ? ' portal-nav__link--locked' : ''}`}
              >
                <span className="portal-nav__icon" aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
                {item.locked && (
                  <span className="portal-nav__lock" title="Upgrade to unlock" aria-label="Upgrade to unlock">
                    🔒
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="portal-nav__footer stack-sm">
          <TierBadge tier={profile?.membership_tier} />
          <Link className="small muted" href={SITE_URL}>
            ← Back to blbd.life
          </Link>
        </div>
      </nav>

      <div className="portal-main">
        <header className="portal-header">
          <div className="row">
            <button
              type="button"
              className="mobile-nav-toggle"
              onClick={() => setNavOpen((open) => !open)}
              aria-expanded={navOpen}
              aria-label="Toggle navigation"
            >
              ☰
            </button>
            <Link href={SITE_URL} className="small muted">
              ← blbd.life
            </Link>
          </div>

          <UserMenu name={name} email={email} avatarUrl={profile?.avatar_url} logoutHref={logoutHref} />
        </header>

        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
}

function UserMenu({
  name,
  email,
  avatarUrl,
  logoutHref,
  round = false,
  admin = false,
}: {
  name: string;
  email: string;
  avatarUrl?: string | null;
  logoutHref: string;
  round?: boolean;
  admin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function signOut() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      // Leave the portal only after its first-party session has been cleared.
      // A full navigation also discards cached authenticated portal UI.
      window.location.replace(logoutHref);
    } catch {
      setSignOutError('Unable to log out. Please try again.');
      setSigningOut(false);
    }
  }

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        type="button"
        className="user-menu__trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={round ? 'Account' : undefined}
      >
        <Avatar name={name} url={avatarUrl} size={round ? 42 : 30} />
        {round ? <span>{name.split(/\s+/)[0]}</span> : name}
      </button>

      {open && (
        <div className="user-menu__panel" role="menu">
          <div className="user-menu__meta">
            <strong>{name}</strong>
            <div>{email}</div>
          </div>
          {round && <><Link href="/dashboard" role="menuitem">Dashboard</Link>
            <Link href="/goals" role="menuitem">Manage goals</Link>
            <Link href="/checkout" role="menuitem">Membership</Link>
            {admin && <><Link href="/admin" role="menuitem">Administration</Link>
              <Link href="/admin/newsletter" role="menuitem">Newsletter</Link></>}</>}
          <Link href="/profile" role="menuitem">
            Edit profile
          </Link>
          <Link href="/settings" role="menuitem">
            Settings
          </Link>
          <button type="button" role="menuitem" onClick={signOut} disabled={signingOut}>
            {signingOut ? 'Logging out…' : 'Log out'}
          </button>
          {signOutError && <p className="field__error" role="alert">{signOutError}</p>}
        </div>
      )}
    </div>
  );
}
