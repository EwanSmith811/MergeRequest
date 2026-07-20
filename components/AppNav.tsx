'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CalendarDays, Dumbbell, Heart, MessageCircle } from 'lucide-react';
import type { Viewer } from '@/lib/types';
import { ThemeToggle } from '@/components/ThemeToggle';

export function AppNav({ viewer, feedLocked = false }: { viewer: Viewer | null; feedLocked?: boolean }) {
  const pathname = usePathname();
  const feedHref = feedLocked ? '/start?locked=feed' : '/feed';
  const links = [
    ['/course', 'Learn', BookOpen, ['/course']],
    ['/challenges', 'Daily', CalendarDays, ['/challenges']],
    ['/trainer', 'Train', Dumbbell, ['/trainer', '/practice']],
    [feedHref, 'Feed', Heart, ['/feed', '/profiles']],
    ['/matches', 'Chat', MessageCircle, ['/matches', '/dm-practice', '/intros']]
  ] as const;
  const active = (routes: readonly string[]) => routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  return <>
    <header className="topbar">
      <Link href="/" className="brand" aria-label="Merge Request home">
        <span className="brand-mark"><img src="/merge-request-app-icon.svg" alt=""/></span>
        <span className="brand-copy"><strong className="brand-wordmark"><span>MERGE</span><span>REQUEST</span></strong><small>train · review · ship</small></span>
      </Link>
      <nav className="nav">{links.map(([href, label, , routes]) => { const selected = active(routes); return <Link className={selected ? 'active' : ''} href={href} key={label} aria-current={selected ? 'page' : undefined} aria-label={label === 'Feed' && feedLocked ? 'Feed locked—open setup requirements' : undefined}>{label}{label === 'Feed' && feedLocked ? <span className="nav-lock">Locked</span> : null}</Link>; })}{!viewer && <Link href="/demo">Demo login</Link>}</nav>
      <div className="topbar-actions"><ThemeToggle/>{viewer ? <div className="demo-bar"><Link className="account-link" href="/profile" aria-label={`Open ${viewer.displayName}'s profile`}><strong>{viewer.displayName}</strong><span>{viewer.isSeed ? 'demo persona' : viewer.tier}</span></Link><form action={viewer.isSeed ? '/api/demo/logout' : '/api/auth/logout'} method="post"><button>Log out</button></form></div> : <Link className="button small" href="/auth">Create account</Link>}</div>
    </header>
    <nav className="bottom-nav">{links.map(([href, label, Icon, routes]) => { const selected = active(routes); return <Link className={selected ? 'active' : ''} href={href} key={label} aria-current={selected ? 'page' : undefined}><Icon size={18}/>{label === 'Feed' && feedLocked ? <span className="bottom-lock"/> : null}<br/>{label}</Link>; })}</nav>
  </>;
}
