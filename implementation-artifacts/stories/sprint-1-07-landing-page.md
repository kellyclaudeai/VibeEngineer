# Story: Landing Page (Marketing Homepage)

**Sprint:** 1  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-04 (UI Shell), S1-05 (Design System)

---

## User Story

As a **potential user**,  
I want **a compelling landing page that explains the platform's value**,  
So that **I can decide if VibeEngineer is right for me**.

---

## Acceptance Criteria

**Functional:**
- [ ] Hero section (headline, subheadline, CTA button)
- [ ] Problem/Solution section (why VibeEngineer exists)
- [ ] Curriculum overview (Full-Stack + iOS track cards)
- [ ] Pricing teaser (monthly vs annual, link to /pricing)
- [ ] Social proof (testimonials or "Join 1,247 engineers" banner)
- [ ] Footer with links
- [ ] CTA button links to `/signup`

**Non-functional:**
- [ ] Performance: Page load <2 seconds (Lighthouse score >90)
- [ ] Accessibility: WCAG 2.1 AA compliance
- [ ] Responsive: Works on mobile (320px+), tablet, desktop
- [ ] SEO: Meta tags, Open Graph, Twitter Card configured

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] No unit tests required (static page)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Test on mobile/tablet/desktop, verify responsiveness
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Hero section:**
   - Headline: "Transform from Vibe Coder to Software Engineer"
   - Subheadline: "Master full-stack and iOS development through interactive, project-based curriculum"
   - CTA button: "Start Free Lesson →"
   - Background: Gradient (purple → blue)
   
   ```tsx
   <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 to-blue-900">
     <div className="container text-center">
       <h1 className="text-6xl md:text-7xl font-extrabold text-white mb-6">
         Transform from Vibe Coder to Software Engineer
       </h1>
       <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
         Master full-stack and iOS development through interactive, project-based curriculum
       </p>
       <a href="/signup" className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg shadow-glow-purple hover:scale-105 transition-transform">
         Start Free Lesson →
       </a>
     </div>
   </section>
   ```

2. **Problem/Solution section:**
   - Problem: "You've built projects, but struggle with system design interviews"
   - Solution: "VibeEngineer bridges the gap between bootcamp grad and senior engineer"
   - Two-column layout (desktop), stacked (mobile)

3. **Curriculum overview:**
   - Two track cards: Full-Stack (40 lessons) + iOS (35 lessons)
   - Card design: Icon, title, lesson count, "View Curriculum" link
   
   ```tsx
   <div className="grid md:grid-cols-2 gap-8">
     <div className="bg-bg-secondary border border-white/10 rounded-lg p-8 hover:border-purple-500 transition">
       <div className="text-5xl mb-4">💻</div>
       <h3 className="text-2xl font-bold mb-2">Full-Stack Development</h3>
       <p className="text-text-tertiary mb-4">40 lessons covering React, Next.js, databases, and system design</p>
       <a href="/curriculum/full-stack" className="text-purple-400 hover:underline">View Curriculum →</a>
     </div>
     
     <div className="bg-bg-secondary border border-white/10 rounded-lg p-8 hover:border-purple-500 transition">
       <div className="text-5xl mb-4">📱</div>
       <h3 className="text-2xl font-bold mb-2">iOS Development</h3>
       <p className="text-text-tertiary mb-4">35 lessons covering Swift, SwiftUI, and iOS architecture</p>
       <a href="/curriculum/ios" className="text-purple-400 hover:underline">View Curriculum →</a>
     </div>
   </div>
   ```

4. **Pricing teaser:**
   - Two cards: Monthly ($50/mo) vs Annual ($250/yr, 58% savings badge)
   - CTA: "View Full Pricing →" links to `/pricing`

5. **SEO metadata:**
   - File: `app/page.tsx`
   ```typescript
   export const metadata = {
     title: 'VibeEngineer - Transform from Vibe Coder to Software Engineer',
     description: 'Master full-stack and iOS development through interactive, project-based curriculum. Join 1,247 engineers learning system design and professional software engineering.',
     openGraph: {
       title: 'VibeEngineer - Software Engineering Mastery',
       description: 'Interactive lessons on React, Next.js, Swift, and system design',
       images: ['/og-image.jpg'],
     },
     twitter: {
       card: 'summary_large_image',
       title: 'VibeEngineer',
       description: 'Transform from vibe coder to professional engineer',
     },
   }
   ```

**Files to create/modify:**
- `app/page.tsx`
- `components/landing/hero.tsx`
- `components/landing/track-cards.tsx`
- `components/landing/pricing-teaser.tsx`
- `public/og-image.jpg` (Open Graph image, 1200x630px)

**Third-party integrations:**
- N/A (static page)

**Testing strategy:**
- **Manual tests:**
  1. Load page → Verify hero renders, CTA button works
  2. Resize window → Verify responsive layout
  3. Test SEO → Use https://metatags.io to preview Open Graph
  4. Lighthouse audit → Verify score >90

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-homepage.png`  
**Prototype:** `/planning-artifacts/prototypes/landing-page.html`  
**Design specs:** UX Design Section 3.1 (High-Fidelity Mockups)

---

## Risks & Mitigation

**Risk 1:** Large images slow page load  
**Mitigation:** Use Next.js `<Image>` component (auto-optimizes), WebP format, lazy loading

**Risk 2:** CTA button not prominent enough  
**Mitigation:** Use gradient + glow shadow, test on real devices

---

## Notes

- **Estimated time:** 8 hours
  - 3 hours: Hero + problem/solution sections
  - 2 hours: Curriculum cards + pricing teaser
  - 2 hours: Responsive design (mobile/tablet)
  - 1 hour: SEO metadata + testing

- **Next action:** Once landing page is complete, proceed to S1-08 (Pricing Page)
