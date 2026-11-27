import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AuthModal } from '@/components/AuthModal';

export const metadata: Metadata = {
  title: 'RoomAndJob | Room & Job Marketplace — Post and Earn',
  description:
    'The cleanest, fastest place in Nepal and abroad to find verified rooms, flats, and jobs. Students earn commissions by sharing vacant spaces and openings. roomandjob.com',
  icons: {
    icon: '/logo.svg',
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
        </AuthProvider>
      </body>
    </html>
  );
}
