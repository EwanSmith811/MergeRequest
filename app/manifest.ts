import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Merge Request',
    short_name: 'Merge Request',
    description: 'Train real conversations, review the diff, and ship what works.',
    start_url: '/',
    display: 'standalone',
    background_color: '#141210',
    theme_color: '#141210',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
  };
}
