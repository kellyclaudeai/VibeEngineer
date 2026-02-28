# Story: Pricing Page

**Sprint:** 1  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-04 (UI Shell), S1-05 (Design System)

---

## User Story

As a **potential subscriber**,  
I want **a clear pricing page comparing monthly vs annual plans**,  
So that **I can decide which subscription option is best for me**.

---

## Acceptance Criteria

**Functional:**
- [ ] Two pricing cards: Monthly ($50/mo) vs Annual ($250/yr)
- [ ] "Best Value" badge on annual plan
- [ ] Savings calculation displayed (58% off, $350/year saved)
- [ ] Feature comparison list (8-10 features)
- [ ] FAQ section (5-7 common questions)
- [ ] CTA buttons link to `/signup` (not Stripe yet, handled in Sprint 3)
- [ ] 30-day money-back guarantee section

**Non-functional:**
- [ ] Performance: Page load <2 seconds
- [ ] Accessibility: Screen reader compatible, keyboard navigable
- [ ] Responsive: Works on mobile/tablet/desktop
- [ ] SEO: Meta tags configured

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] No unit tests required (static page)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Test on mobile/tablet/desktop
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Pricing cards (2-column grid):**
   ```tsx
   <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
     {/* Monthly plan */}
     <div className="bg-bg-secondary border border-white/10 rounded-lg p-8">
       <h3 className="text-2xl font-bold mb-2">Monthly</h3>
       <div className="mb-4">
         <span className="text-5xl font-bold">$50</span>
         <span className="text-text-tertiary">/month</span>
       </div>
       <ul className="space-y-3 mb-6">
         <li className="flex items-center">
           <svg className="w-5 h-5 text-purple-400 mr-3">✓</svg>
           <span>Access to all 75 lessons</span>
         </li>
         {/* More features */}
       </ul>
       <a href="/signup" className="block w-full py-3 bg-purple-500 text-center rounded-lg font-semibold hover:bg-purple-600 transition">
         Subscribe Monthly
       </a>
       <p className="text-sm text-text-muted mt-4 text-center">Billed monthly, cancel anytime</p>
     </div>
     
     {/* Annual plan (featured) */}
     <div className="bg-bg-secondary border-2 border-purple-500 rounded-lg p-8 relative">
       <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
         BEST VALUE
       </div>
       <h3 className="text-2xl font-bold mb-2">Annual</h3>
       <div className="mb-4">
         <span className="text-5xl font-bold">$250</span>
         <span className="text-text-tertiary">/year</span>
       </div>
       <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2 mb-4">
         <span className="text-green-400 font-semibold">Save $350/year (58% off)</span>
       </div>
       <ul className="space-y-3 mb-6">
         {/* Same features as monthly */}
       </ul>
       <a href="/signup" className="block w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-center rounded-lg font-semibold shadow-glow-purple hover:scale-105 transition">
         Subscribe Annually
       </a>
       <p className="text-sm text-text-muted mt-4 text-center">Billed annually, cancel anytime</p>
     </div>
   </div>
   ```

2. **Feature list (shared between both plans):**
   - 75+ interactive lessons (Full-Stack + iOS)
   - System design deep dives
   - Live code editor with instant feedback
   - Video lessons with expert instructors
   - Progress tracking & achievements
   - Community access (Post-MVP)
   - Lifetime updates
   - Certificate of completion

3. **FAQ section:**
   - File: `components/pricing/faq.tsx`
   - Questions:
     1. "What's included in the subscription?"
     2. "Can I cancel anytime?"
     3. "Do you offer refunds?"
     4. "Is there a free trial?"
     5. "Do you offer team pricing?"

4. **Money-back guarantee:**
   ```tsx
   <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6 max-w-3xl mx-auto">
     <div className="flex items-center gap-4">
       <div className="text-5xl">🛡️</div>
       <div>
         <h3 className="text-xl font-bold mb-2">30-Day Money-Back Guarantee</h3>
         <p className="text-text-tertiary">
           Try VibeEngineer risk-free. If you're not satisfied within 30 days, we'll refund your money, no questions asked.
         </p>
       </div>
     </div>
   </div>
   ```

5. **SEO metadata:**
   ```typescript
   export const metadata = {
     title: 'Pricing - VibeEngineer',
     description: 'Choose the plan that works for you. Monthly ($50/mo) or Annual ($250/yr, save 58%). 30-day money-back guarantee.',
   }
   ```

**Files to create/modify:**
- `app/pricing/page.tsx`
- `components/pricing/pricing-cards.tsx`
- `components/pricing/faq.tsx`

**Testing strategy:**
- **Manual tests:**
  1. Load page → Verify both pricing cards render
  2. Click CTA buttons → Verify links to `/signup`
  3. Resize window → Verify responsive layout
  4. Test FAQ accordion → Verify expand/collapse works

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-paywall.png` (similar layout)  
**Prototype:** `/planning-artifacts/prototypes/landing-page.html` (pricing section)  
**Design specs:** UX Design Section 3.1

---

## Risks & Mitigation

**Risk 1:** Pricing too high compared to competitors  
**Mitigation:** Highlight value (system design, not just tutorials). Offer launch discount ($39/mo).

**Risk 2:** Annual savings calculation confusing  
**Mitigation:** Show clear math: "$50 × 12 = $600/year, save $350 with annual plan"

---

## Notes

- **Estimated time:** 5 hours
  - 2 hours: Pricing cards + feature list
  - 1 hour: FAQ section
  - 1 hour: Money-back guarantee + social proof
  - 1 hour: Responsive design + testing

- **Pricing strategy:**
  - Monthly: $50/mo (target: 50% of subscribers)
  - Annual: $250/yr (target: 50% of subscribers, reduces churn)
  - Lifetime value (LTV): Annual = $250 immediate, Monthly = $50 × 10 months avg = $500

- **Next action:** Sprint 1 complete! Move to Sprint 2 (Core Features)
