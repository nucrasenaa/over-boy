import type { Metadata } from 'next';
import { siteMetadata, siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteMetadata.title,
  description: siteMetadata.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteUrl,
    siteName: 'OVER BOY',
    locale: 'th_TH',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'OVER BOY เสื้อผ้าผู้ชายไซซ์ใหญ่' }],
  },
  twitter: { card: 'summary_large_image', title: siteMetadata.title, description: siteMetadata.description, images: ['/og-image.jpg'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
