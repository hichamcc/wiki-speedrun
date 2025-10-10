import './globals.css'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

export const metadata = {
  title: 'Wiki Speedrun - Wikipedia Racing Game | Challenge Your Knowledge',
  description: 'Race against time in the ultimate Wikipedia speedrun game! Navigate from one article to another using only links. Challenge friends, compete on leaderboards, and test your knowledge across 50+ challenges.',
  keywords: ['wikipedia game', 'wiki speedrun', 'wikipedia race', 'educational game', 'trivia game', 'knowledge challenge', 'wikipedia navigation', 'online game', 'free game', 'browser game'],
  authors: [{ name: 'Wiki Speedrun' }],
  creator: 'Wiki Speedrun',
  publisher: 'Wiki Speedrun',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Wiki Speedrun - Wikipedia Racing Game',
    description: 'Race against time! Navigate Wikipedia from one article to another. 50+ challenges, global leaderboards, and endless fun. Play free now!',
    url: '/',
    siteName: 'Wiki Speedrun',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Wiki Speedrun - Wikipedia Racing Game',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wiki Speedrun - Wikipedia Racing Game',
    description: 'Race against time! Navigate Wikipedia from one article to another. 50+ challenges, global leaderboards, and endless fun.',
    images: ['/og-image.png'],
    creator: '@wikispeedrun',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your verification codes when ready
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#4F46E5" />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
