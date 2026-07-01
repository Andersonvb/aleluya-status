import type { Metadata } from 'next'

import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Estado de Aleluya',
  description: 'Estado operativo en tiempo real de los servicios de Aleluya.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-app-background antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
