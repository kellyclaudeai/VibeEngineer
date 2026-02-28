import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VibeEngineer - Master Full-Stack & iOS Development',
  description: 'Learn modern software engineering through hands-on projects and real-world challenges.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
