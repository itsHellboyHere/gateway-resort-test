import localFont from 'next/font/local';
import { LIVE, SITE_URL, resort } from '@/content/site';
import './globals.css';

const italiana = localFont({ src: '../assets/fonts/italiana.woff2', variable: '--f-italiana', display: 'swap' });
const hanken = localFont({ src: '../assets/fonts/hanken.woff2', variable: '--f-hanken', weight: '100 900', display: 'swap' });
const garamond = localFont({ src: '../assets/fonts/garamond-italic.woff2', variable: '--f-garamond', weight: '400 800', style: 'italic', display: 'swap', preload: false, adjustFontFallback: 'Times New Roman' });
// Hanken Grotesk has no rupee sign; this file holds only that one.
const rupee = localFont({ src: '../assets/fonts/rupee-sans.woff2', variable: '--f-rupee', weight: '100 900', display: 'swap', preload: false, adjustFontFallback: false });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: resort.title,
  description: resort.description,
  alternates: { canonical: '/' },
  robots: LIVE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: 'website', locale: 'en_IN', siteName: resort.name, title: resort.title, description: resort.description, url: '/' },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};
export const viewport = { themeColor: '#fbfaf1', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return <html lang="en-IN" className={`${italiana.variable} ${hanken.variable} ${garamond.variable} ${rupee.variable}`}><body>{children}</body></html>;
}
