import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Merge Request',
    short_name: 'Merge Request',
    description: 'Practice everyday conversations and get feedback on your words.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8f6ef',
    theme_color: '#f8f6ef',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
  };
}
