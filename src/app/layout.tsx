import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { PwaInstallBanner } from '@/components/PwaInstallBanner';

export const viewport: Viewport = {
  themeColor: '#073B70',
};

export const metadata: Metadata = {
  title: 'RoomAndJob | Room & Job Marketplace — Post and Earn',
  description:
    'The cleanest, fastest place in Nepal and abroad to find verified rooms, flats, and jobs. Students earn commissions by sharing vacant spaces and openings. roomandjob.com',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'RoomAndJob',
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/logo.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F2F5F9] text-[#263445] antialiased">
        <AuthProvider>
          {children}
          <AuthModal />
          <PwaInstallBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
