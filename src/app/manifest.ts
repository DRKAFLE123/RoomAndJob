import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RoomAndJob — Post and Earn',
    short_name: 'RoomAndJob',
    description:
      'Find verified rooms, flats, and jobs in Nepal and abroad. Students and locals earn commissions by sharing openings.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F2F5F9',
    theme_color: '#073B70',
    categories: ['lifestyle', 'business', 'utilities'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
    shortcuts: [
      {
        name: 'Rooms & Flats',
        short_name: 'Rooms',
        description: 'Browse verified rooms and flats near you',
        url: '/?tab=room',
        icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Jobs',
        short_name: 'Jobs',
        description: 'Explore latest job openings & vacancies',
        url: '/?tab=job',
        icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Post Room or Job',
        short_name: 'Post',
        description: 'Post a vacant room or job opening',
        url: '/post',
        icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}
