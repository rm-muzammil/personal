import type { Metadata, Viewport } from 'next'
import './globals.css'
import BottomNav from '@/components/BottomNav'
import Sidebar from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'Personal — Health Tracker',
  description: 'Daily health, training, nutrition, recovery & service tracker',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Personal',
  },
}

export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="min-h-screen">
        <div className="flex min-h-screen">
          {/* Desktop Sidebar */}
          <Sidebar />

          {/* Main content */}
          <main className="flex-1 md:ml-56 pb-20 md:pb-0 min-h-screen">
            <div className="max-w-2xl mx-auto px-4 py-6">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile Bottom Nav */}
        <BottomNav />
      </body>
    </html>
  )
}
