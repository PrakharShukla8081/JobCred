import { Analytics } from '@vercel/analytics/next'
import { Inter, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { MotionEffects } from '@/components/motion-effects'
import { SiteFooter } from '@/components/site-footer'
import { allowIndexing, siteOrigin } from '@/lib/seo'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const canonicalUrl = new URL('/', siteOrigin)
const socialImage = new URL('/opengraph-image', siteOrigin).toString()

export const metadata: Metadata = {
  title: 'JobCred — Hire better. Become better.',
  description: 'Evidence-based talent decisions with AI-assisted analysis and human review. JobCred helps employers understand skills and candidates build their next chapter.',
  generator: 'JobCred',
  metadataBase: new URL(siteOrigin),
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    title: 'JobCred — Hire better. Become better.',
    description: 'Evidence-based talent decisions with AI-assisted analysis and human review.',
    url: canonicalUrl,
    images: [socialImage],
    siteName: 'JobCred',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JobCred — Hire better. Become better.',
    description: 'Evidence-based talent decisions with AI-assisted analysis and human review.',
    images: [socialImage],
  },
  robots: allowIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F5F7FA',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
        <MotionEffects />
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
