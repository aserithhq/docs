import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import 'katex/dist/katex.min.css';
import './globals.css';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
});

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Guides & Reference for Aserith Products`,
    template: `%s | ${SITE_NAME}`,
  },
  description: 'Official multi-service documentation hub for Aserith for Discord, Atlas, and upcoming Aserith tools.',
  icons: { icon: '/brand/aserith-icon.png' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
