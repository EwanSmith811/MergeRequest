import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@/app/globals.css';
import '@/app/studio.css';
import { AppNav } from '@/components/AppNav';
import { getViewer } from '@/lib/viewer';
import { env, accountsEnabled } from '@/lib/env';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Merge Request · Conversation practice', template: '%s · Merge Request' },
  description: 'Practice everyday conversations and get feedback on your words.',
  applicationName: 'Merge Request',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Merge Request', statusBarStyle: 'default' },
  icons: { icon: '/icon.svg', apple: '/apple-icon.png' }
};
export const viewport: Viewport = { colorScheme: 'light dark', themeColor: '#f8f6ef' };

const themeScript = `try {const t=localStorage.getItem('merge-request-theme') === 'dark' ? 'dark' : 'light'; document.documentElement.dataset.theme=t; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t==='dark'?'#211e1c':'#f8f6ef')} catch {}`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const viewer = await getViewer();
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head>
    <body><div className="shell">
      <a className="skip-link" href="#content">Skip to content</a>
      <AppNav viewer={viewer} accountsEnabled={accountsEnabled()} demoEnabled={env.demoLoginEnabled}/>
      <main id="content">{children}</main>
    </div></body></html>;
}
