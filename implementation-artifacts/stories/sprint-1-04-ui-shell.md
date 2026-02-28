# Story: UI Shell (Layout, Navigation, Footer)

**Sprint:** 1  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-01 (Project Setup)

---

## User Story

As a **user**,  
I want **a consistent navigation bar and footer across all pages**,  
So that **I can easily navigate the platform and access key features**.

---

## Acceptance Criteria

**Functional:**
- [ ] Top navigation bar (logo, nav links, user avatar dropdown)
- [ ] Navigation links: Dashboard, Curriculum, Progress, Community
- [ ] User avatar dropdown: Profile, Settings, Subscription, Logout
- [ ] Footer with links: About, Pricing, Blog, FAQ, Terms, Privacy
- [ ] Mobile hamburger menu (slides in from left on <768px)
- [ ] Logo links to homepage (if logged out) or dashboard (if logged in)
- [ ] Active page highlighted in navigation

**Non-functional:**
- [ ] Performance: Navigation renders instantly (<100ms)
- [ ] Accessibility: Keyboard navigable (Tab, Enter), ARIA labels present
- [ ] Responsive: Works on mobile (320px+), tablet (768px+), desktop (1440px+)

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Unit tests: N/A (UI component, manual testing sufficient for MVP)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Navigate on desktop/tablet/mobile, test keyboard navigation
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Create root layout:**
   - File: `app/layout.tsx`
   ```typescript
   import Navigation from '@/components/navigation'
   import Footer from '@/components/footer'
   
   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body>
           <Navigation />
           <main>{children}</main>
           <Footer />
         </body>
       </html>
     )
   }
   ```

2. **Navigation component:**
   - File: `components/navigation.tsx`
   - Layout (desktop):
     ```
     [Logo] Dashboard Curriculum Progress Community [Avatar▼]
     ```
   - Avatar dropdown (click to toggle):
     ```
     Profile
     Account Settings
     Subscription
     ---
     Help & Support
     Logout
     ```
   - Mobile (<768px): Hamburger menu icon (☰), slides in from left
   
   - Code structure:
   ```typescript
   'use client'
   
   import { useState } from 'react'
   import Link from 'next/link'
   import { usePathname } from 'next/navigation'
   import { useUserStore } from '@/stores/user-store'
   
   export default function Navigation() {
     const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
     const [dropdownOpen, setDropdownOpen] = useState(false)
     const pathname = usePathname()
     const user = useUserStore((state) => state.user)
     
     const navLinks = [
       { href: '/dashboard', label: 'Dashboard' },
       { href: '/curriculum', label: 'Curriculum' },
       { href: '/progress', label: 'Progress' },
       { href: '/community', label: 'Community' }
     ]
     
     return (
       <nav className="bg-dark-secondary border-b border-white/10">
         <div className="container mx-auto px-6 py-4 flex items-center justify-between">
           {/* Logo */}
           <Link href={user ? '/dashboard' : '/'} className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
             VibeEngineer
           </Link>
           
           {/* Desktop nav links */}
           <div className="hidden md:flex gap-8">
             {navLinks.map((link) => (
               <Link
                 key={link.href}
                 href={link.href}
                 className={`text-sm font-medium transition-colors ${
                   pathname === link.href
                     ? 'text-purple-400'
                     : 'text-gray-300 hover:text-white'
                 }`}
                 aria-current={pathname === link.href ? 'page' : undefined}
               >
                 {link.label}
               </Link>
             ))}
           </div>
           
           {/* User avatar + dropdown */}
           {user && (
             <div className="relative">
               <button
                 onClick={() => setDropdownOpen(!dropdownOpen)}
                 className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-400 to-blue-400 text-white font-semibold flex items-center justify-center"
                 aria-expanded={dropdownOpen}
               >
                 {user.full_name?.charAt(0) || 'U'}
               </button>
               
               {dropdownOpen && (
                 <div className="absolute right-0 mt-2 w-48 bg-dark-secondary border border-white/10 rounded-lg shadow-lg">
                   {/* Dropdown items */}
                 </div>
               )}
             </div>
           )}
           
           {/* Mobile hamburger */}
           <button
             onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
             className="md:hidden"
             aria-label="Toggle menu"
           >
             ☰
           </button>
         </div>
       </nav>
     )
   }
   ```

3. **Footer component:**
   - File: `components/footer.tsx`
   - Layout:
     ```
     VibeEngineer | About | Pricing | Blog | FAQ | Terms | Privacy
     © 2026 VibeEngineer. All rights reserved.
     ```
   - Styling: Dark background, gray text, centered

4. **Responsive behavior:**
   - Desktop (>968px): Full nav visible
   - Tablet (768-968px): Nav links collapse to hamburger
   - Mobile (<768px): Hamburger menu, slide-in drawer

**Files to create/modify:**
- `app/layout.tsx`
- `components/navigation.tsx`
- `components/footer.tsx`
- `components/ui/mobile-menu.tsx` (slide-in drawer)

**Third-party integrations:**
- N/A (pure React components)

**Testing strategy:**
- **Manual tests:**
  1. Navigate to /dashboard → "Dashboard" link highlighted
  2. Click avatar → Dropdown appears
  3. Resize window to <768px → Hamburger menu appears
  4. Click hamburger → Drawer slides in
  5. Press Tab repeatedly → Focus cycles through nav links
  6. Press Enter on nav link → Navigate to page

---

## UX Reference

**Mockup:** UX Design Section 4.5 (Navigation Component)  
**Prototype:** `/planning-artifacts/prototypes/landing-page.html` (see top nav)  
**Design specs:** UX Design Section 6.2 (Typography), Section 6.1 (Color Palette)

---

## Risks & Mitigation

**Risk 1:** Mobile menu doesn't slide in smoothly  
**Mitigation:** Use CSS transitions (`transform: translateX(-100%) → 0`), test on real mobile devices

**Risk 2:** Avatar dropdown doesn't close when clicking outside  
**Mitigation:** Add `useEffect` to listen for outside clicks, close dropdown

**Risk 3:** Active page highlighting doesn't work  
**Mitigation:** Use `usePathname()` from Next.js, compare with current route

---

## Notes

- **Estimated time:** 5 hours
  - 2 hours: Navigation component (desktop + mobile)
  - 1 hour: Avatar dropdown (user menu)
  - 1 hour: Footer component
  - 1 hour: Responsive testing

- **Design system colors (from UX):**
  - Background: `#1a1a2e` (dark secondary)
  - Text: `#e0e0e0` (light gray)
  - Active link: `#a78bfa` (purple)
  - Hover: `#ffffff` (white)

- **Accessibility checklist:**
  - [ ] Keyboard navigation works (Tab, Enter)
  - [ ] ARIA labels on buttons (`aria-label="Toggle menu"`)
  - [ ] Active page indicated (`aria-current="page"`)
  - [ ] Focus visible (outline on focus)

- **Next action:** Once UI shell is complete, proceed to S1-05 (Design System Implementation)
