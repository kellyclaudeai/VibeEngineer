import { getUserProfile } from '@/lib/auth'
import { TopNav } from '@/components/navigation/TopNav'
import { Footer } from '@/components/ui/Footer'
import { redirect } from 'next/navigation'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getUserProfile()

  // Redirect to login if not authenticated
  if (!profile) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a14] to-[#16213e] flex flex-col">
      <TopNav user={profile} />
      
      {/* Skip to main content link (accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-br-lg"
      >
        Skip to main content
      </a>

      <main id="main-content" className="flex-1 container mx-auto px-6 py-8 max-w-7xl">
        {children}
      </main>

      <Footer />
    </div>
  )
}
