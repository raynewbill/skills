import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'InnerArrow — Trace every feeling to its source',
  description:
    'InnerArrow guides you through a compassionate session to discover the core belief behind your emotions.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} bg-gray-50 min-h-screen`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
