import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import 'katex/dist/katex.min.css';
import './globals.css';
import { OG_IMAGE_DEFAULT, SITE_NAME, SITE_URL } from '@/lib/seo';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
});

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07080e' },
    { media: '(prefers-color-scheme: light)', color: '#f6f7fb' },
  ],
  colorScheme: 'dark light',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('aserith-docs-theme');var r=document.documentElement;if(t==='light'||t==='dark'){r.dataset.theme=t;r.style.colorScheme=t;}else{r.style.colorScheme=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Guides & Reference for Aserith Products`,
    template: `%s | ${SITE_NAME}`,
  },
  description: 'Official multi-service documentation hub for Aserith for Discord, Atlas, docker-bao, Meridian, and upcoming Aserith tools.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/brand/aserith-mark.svg', type: 'image/svg+xml' },
      { url: '/brand/aserith-icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/brand/aserith-icon.png', sizes: '512x512' }],
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    images: [{ url: `${SITE_URL}${OG_IMAGE_DEFAULT}`, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [`${SITE_URL}${OG_IMAGE_DEFAULT}`],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
