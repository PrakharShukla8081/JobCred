import { Analytics } from '@vercel/analytics/next'
import localFont from 'next/font/local'
import type { Metadata, Viewport } from 'next'
import { MotionEffects } from '@/components/motion-effects'
import { SiteFooter } from '@/components/site-footer'
import { allowIndexing, siteOrigin } from '@/lib/seo'
import './globals.css'

// Kept in the repo so that a build never depends on reaching Google Fonts.
const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '100 900', variable: '--font-inter' })
const geistMono = localFont({ src: './fonts/geist-mono-latin.woff2', weight: '100 900', variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'JobCred — Hire better. Become better.',
  description: 'Evidence-based talent decisions with AI-assisted analysis and human review. JobCred helps employers understand skills and candidates build their next chapter.',
  generator: 'JobCred',
  openGraph: {
    title: 'JobCred — Hire better. Become better.',
    description: 'Evidence-based talent decisions with AI-assisted analysis and human review.',
    url: siteOrigin,
    siteName: 'JobCred',
    type: 'website',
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
  // The font variables must be on <html>, because :root in globals.css refers to them.
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} bg-background`}>
      <body className="font-sans antialiased">
        <MotionEffects />
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
