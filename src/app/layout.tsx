import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '../../public/round3/theme.css';
import '../../public/round3/home.css';
import '../../public/round3/dashboard.css';
import './round-portal.css';
import { betaIsIsolated } from '@/lib/admin/environment';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  ...(betaIsIsolated() && { icons: {icon:'/round3/3a2fe71a41586977.png',apple:'/round3/3a2fe71a41586977.png'} }),
  title: {
    default: 'BLBD Member Portal',
    template: '%s · BLBD',
  },
  description:
    'Better Living Better Dying — a community for those ready to face life and death with courage, humor, and purpose.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: betaIsIsolated() ? '#f4f1ea' : '#28264d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-round={betaIsIsolated() ? '3' : undefined}>
      <body>{children}</body>
    </html>
  );
}
