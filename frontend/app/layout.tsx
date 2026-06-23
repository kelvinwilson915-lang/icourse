import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import TopBanner from '@/components/TopBanner'
import AICareerCompass from '@/components/AICareerCompass'

const inter = Inter({ subsets: ['latin'] })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: 'iCourse - Learn Skills That Pay',
  description: 'A scalable online course selling platform for the Nigerian market.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${playfair.variable}`}>
        <TopBanner />
        <Header />
        <main>{children}</main>
        <AICareerCompass />
      </body>
    </html>
  )
}
