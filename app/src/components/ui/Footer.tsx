import Link from 'next/link'

export function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinks = [
    { href: '/about', label: 'About' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
    { href: '/terms', label: 'Terms' },
    { href: '/privacy', label: 'Privacy' },
  ]

  return (
    <footer className="bg-[#1a1a2e] border-t border-white/10 mt-auto">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Links */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6">
          {footerLinks.map((link, index) => (
            <span key={link.href} className="flex items-center gap-2">
              <Link
                href={link.href}
                className="text-sm text-gray-400 hover:text-purple-400 transition-colors"
              >
                {link.label}
              </Link>
              {index < footerLinks.length - 1 && (
                <span className="text-gray-600">|</span>
              )}
            </span>
          ))}
        </div>

        {/* Copyright */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            © {currentYear} VibeEngineer. All rights reserved.
          </p>
        </div>

        {/* Logo (optional, smaller version) */}
        <div className="text-center mt-4">
          <span className="text-lg font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            VibeEngineer
          </span>
        </div>
      </div>
    </footer>
  )
}
