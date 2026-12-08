'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CalendarDays, Heart, MessageCircle, MessagesSquare } from 'lucide-react';
import type { Viewer } from '@/lib/types';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { href: '/course', label: 'Lessons', icon: BookOpen, paths: ['/course'] },
  { href: '/challenges', label: 'Daily', icon: CalendarDays, paths: ['/challenges'] },
  { href: '/trainer', label: 'Practice', icon: MessagesSquare, paths: ['/trainer', '/practice'] },
  { href: '/feed', label: 'Feed', icon: Heart, paths: ['/feed', '/profiles'] },
  { href: '/matches', label: 'Chats', icon: MessageCircle, paths: ['/matches', '/dm-practice', '/intros'] }
];

export function AppNav({ viewer, accountsEnabled, demoEnabled }: { viewer: Viewer | null; accountsEnabled: boolean; demoEnabled: boolean }) {
  const pathname = usePathname();
  return <header className="site-header">
    <Link href="/" className="site-brand" aria-label="Merge Request home">
      <img src="/merge-request-mark-dark.svg" alt="" width="25" height="25"/>
      Merge Request
    </Link>
    <nav aria-label="Main navigation" className="site-nav">
      {links.map(({ href, label, paths, icon: Icon }) => <Link key={href} href={href}
        aria-current={paths.some(path => pathname === path || pathname.startsWith(path + '/')) ? 'page' : undefined}>
        <Icon size={19}/>{label}
      </Link>)}
    </nav>
    <div className="site-utilities">
      <ThemeToggle/>
      {viewer ? <>
        <Link className="profile-link" href="/profile">{viewer.displayName}</Link>
        <form action={viewer.isSeed ? '/api/demo/logout' : '/api/auth/logout'} method="post"><button className="utility-action">Log out</button></form>
      </> : <>
        {accountsEnabled && <Link className="profile-link" href="/auth">Sign in</Link>}
        {demoEnabled && <Link className="utility-action" href="/demo">Try demo</Link>}
      </>}
    </div>
  </header>;
}
