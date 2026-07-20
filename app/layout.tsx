import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Press_Start_2P } from 'next/font/google';
import '@/app/globals.css';
import { AppNav } from '@/components/AppNav';
import { getViewer } from '@/lib/viewer';
import { getJourneyProgress } from '@/lib/store';
import { InterfaceEffects } from '@/components/InterfaceEffects';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
const pixel = Press_Start_2P({ weight: '400', subsets: ['latin'], variable: '--font-pixel-face', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Merge Request', template: '%s · Merge Request' },
  description: 'Train real conversations, review the diff, and ship what works.',
  applicationName: 'Merge Request',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Merge Request', statusBarStyle: 'black-translucent' },
  icons: {
    icon: '/icon.svg',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }]
  }
};
export const viewport: Viewport = { colorScheme: 'dark light', themeColor: '#141210' };

const themeScript = `(function(){try{var saved=localStorage.getItem('merge-request-theme');var theme=saved==='light'?'light':'dark';document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').setAttribute('content',theme==='dark'?'#141210':'#f2ece2')}catch(e){document.documentElement.dataset.theme='dark'}})()`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const viewer = await getViewer();
  const feedLocked = Boolean(viewer && !viewer.isSeed && !(await getJourneyProgress(viewer)).datingUnlocked);
  return <html lang="en" suppressHydrationWarning><head><meta name="theme-color" content="#141210"/><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body className={`${geist.variable} ${geistMono.variable} ${pixel.variable}`}><InterfaceEffects/><main className="shell"><AppNav viewer={viewer} feedLocked={feedLocked}/>{children}</main></body></html>;
}
