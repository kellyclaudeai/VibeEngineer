# Story 3-03: Paywall Gate

**Sprint:** 3  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-02 complete (Stripe webhooks updating subscription status)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer platform owner**,  
I want to **restrict premium lessons to subscribers only**,  
So that **we can monetize the platform while offering a free trial lesson**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Access control enforced** — Non-subscribers can access only 1 free lesson (first lesson of any track)
- [ ] **Paywall modal appears** — When non-subscriber clicks on premium lesson, modal appears with subscription CTA
- [ ] **Lock icon displayed** — Premium lessons show lock icon in curriculum view and lesson cards
- [ ] **Subscription check API** — `GET /api/lessons/:id/access` returns `{ canAccess: boolean, reason: string }`
- [ ] **Redirect to Stripe Checkout** — "Subscribe Now" button in paywall modal redirects to Stripe Checkout (Story 3-01)
- [ ] **Free lesson accessible** — Lesson 1 of Full-Stack and Lesson 1 of iOS are always accessible (no paywall)
- [ ] **Premium badge displayed** — Subscribed users see "Premium" badge in navigation header
- [ ] **Paywall dismissable** — User can close paywall modal (X button or ESC key)

### Non-Functional Requirements

- [ ] **Security:** Access control enforced on server-side (API routes), not just client-side
- [ ] **Performance:** Subscription status check completes <300ms
- [ ] **Accessibility:** Paywall modal keyboard-navigable (Tab, ESC, Enter)
- [ ] **Accessibility:** Lock icon has `aria-label="Premium lesson - Subscription required"`
- [ ] **Responsive:** Paywall modal displays correctly on mobile (320px+) and desktop
- [ ] **UX:** Modal includes pricing details ($50/month), benefits list, and social proof

### Definition of Done

- [ ] Code written and tested locally (test with subscribed and non-subscribed users)
- [ ] Access control API route implemented and tested
- [ ] Paywall modal component styled (matches design system)
- [ ] Unit tests added for `usePaywall()` hook and access control API
- [ ] Manual QA: Test with free user → Paywall appears on lesson 2
- [ ] Manual QA: Test with subscribed user → No paywall, all lessons accessible
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Create Access Control API Route:**
```typescript
// app/api/lessons/[id]/access/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { canAccess: false, reason: 'not_authenticated' },
        { status: 401 }
      );
    }
    
    const lessonId = params.id;
    
    // 1. Get lesson details
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select('id, module_id, order_in_module, is_free')
      .eq('id', lessonId)
      .single();
    
    if (lessonError || !lesson) {
      return NextResponse.json(
        { canAccess: false, reason: 'lesson_not_found' },
        { status: 404 }
      );
    }
    
    // 2. Check if lesson is marked as free
    if (lesson.is_free) {
      return NextResponse.json({ 
        canAccess: true, 
        reason: 'free_lesson' 
      });
    }
    
    // 3. Check user subscription status
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('status, current_period_end')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();
    
    if (subscription) {
      // User has active subscription
      return NextResponse.json({ 
        canAccess: true, 
        reason: 'subscribed',
        subscriptionEnd: subscription.current_period_end,
      });
    }
    
    // 4. Check if user has completed any lessons (free trial used)
    const { data: progress } = await supabase
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', user.id)
      .eq('completed', true);
    
    if (progress && progress.length >= 1) {
      // User has completed 1+ lessons, paywall required
      return NextResponse.json({ 
        canAccess: false, 
        reason: 'free_trial_expired',
        lessonsCompleted: progress.length,
      });
    }
    
    // 5. User hasn't completed any lessons yet, allow access
    return NextResponse.json({ 
      canAccess: true, 
      reason: 'free_trial_available' 
    });
    
  } catch (error: any) {
    console.error('Access check error:', error);
    return NextResponse.json(
      { canAccess: false, reason: 'server_error' },
      { status: 500 }
    );
  }
}
```

**2. Create Paywall Modal Component:**
```typescript
// app/components/PaywallModal.tsx
'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  const router = useRouter();
  
  const handleSubscribe = () => {
    router.push('/pricing');
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <DialogTitle className="text-2xl">Unlock All Lessons</DialogTitle>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          <p className="text-muted-foreground">
            You've completed your free lesson! Subscribe to VibeEngineer Premium to unlock all lessons and continue learning.
          </p>
          
          <div className="bg-muted/50 rounded-lg p-6">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">$50</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-green-500 mt-0.5" />
                <span>Unlimited access to all lessons (Full-Stack + iOS)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-green-500 mt-0.5" />
                <span>Interactive code editor with instant feedback</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-green-500 mt-0.5" />
                <span>Track your progress across all lessons</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-green-500 mt-0.5" />
                <span>New lessons added weekly</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-green-500 mt-0.5" />
                <span>Cancel anytime, no questions asked</span>
              </li>
            </ul>
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleSubscribe} 
              size="lg" 
              className="flex-1"
              aria-label="Subscribe to VibeEngineer Premium"
            >
              Subscribe Now
            </Button>
            <Button 
              onClick={onClose} 
              size="lg" 
              variant="outline"
              aria-label="Close paywall modal"
            >
              Maybe Later
            </Button>
          </div>
          
          <p className="text-xs text-center text-muted-foreground">
            Secure payment powered by Stripe. Cancel anytime from your account settings.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**3. Create `usePaywall()` Hook:**
```typescript
// app/hooks/usePaywall.ts
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface PaywallState {
  showPaywall: boolean;
  isLoading: boolean;
  canAccess: boolean;
  reason: string;
}

export function usePaywall(lessonId: string) {
  const { user } = useAuth();
  const [state, setState] = useState<PaywallState>({
    showPaywall: false,
    isLoading: true,
    canAccess: false,
    reason: '',
  });
  
  useEffect(() => {
    if (!user) {
      setState({ showPaywall: false, isLoading: false, canAccess: false, reason: 'not_authenticated' });
      return;
    }
    
    checkAccess();
  }, [lessonId, user]);
  
  const checkAccess = async () => {
    try {
      const response = await fetch(`/api/lessons/${lessonId}/access`);
      const data = await response.json();
      
      setState({
        showPaywall: !data.canAccess && data.reason === 'free_trial_expired',
        isLoading: false,
        canAccess: data.canAccess,
        reason: data.reason,
      });
    } catch (error) {
      console.error('Access check error:', error);
      setState({ showPaywall: false, isLoading: false, canAccess: false, reason: 'error' });
    }
  };
  
  const closePaywall = () => {
    setState((prev) => ({ ...prev, showPaywall: false }));
  };
  
  return { ...state, closePaywall };
}
```

**4. Update Lesson Page to Use Paywall:**
```typescript
// app/lessons/[id]/page.tsx
'use client';

import { usePaywall } from '@/hooks/usePaywall';
import { PaywallModal } from '@/components/PaywallModal';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';

export default function LessonPage({ params }: { params: { id: string } }) {
  const { showPaywall, isLoading, canAccess, closePaywall } = usePaywall(params.id);
  const router = useRouter();
  
  if (isLoading) {
    return <Skeleton className="h-screen" />;
  }
  
  if (!canAccess && !showPaywall) {
    // Access denied (not authenticated)
    router.push('/login');
    return null;
  }
  
  return (
    <>
      {/* Existing lesson page content */}
      <LessonContent lessonId={params.id} />
      
      {/* Paywall modal */}
      <PaywallModal isOpen={showPaywall} onClose={closePaywall} />
    </>
  );
}
```

**5. Add Lock Icon to Premium Lessons (Curriculum View):**
```typescript
// app/components/LessonCard.tsx
import { Lock } from 'lucide-react';

export function LessonCard({ lesson, canAccess }) {
  return (
    <div className="lesson-card">
      <div className="flex items-center gap-2">
        <h3>{lesson.title}</h3>
        {!canAccess && (
          <Lock 
            className="w-4 h-4 text-muted-foreground" 
            aria-label="Premium lesson - Subscription required"
          />
        )}
      </div>
      {/* Rest of lesson card */}
    </div>
  );
}
```

**6. Add Premium Badge to Navigation (Subscribed Users):**
```typescript
// app/components/Navbar.tsx
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';

export function Navbar() {
  const { user, subscription } = useAuth();
  
  return (
    <nav>
      {/* Logo, links, etc. */}
      {subscription?.status === 'active' && (
        <Badge variant="premium" className="ml-2">
          Premium
        </Badge>
      )}
      {/* User menu */}
    </nav>
  );
}
```

---

### Database Schema Updates

**Add `is_free` column to `lessons` table:**
```sql
ALTER TABLE lessons
ADD COLUMN is_free BOOLEAN DEFAULT FALSE;

-- Mark first lesson of each track as free
UPDATE lessons
SET is_free = TRUE
WHERE order_in_module = 1
  AND module_id IN (
    SELECT id FROM modules WHERE order_in_track <= 1
  );
```

**Update lesson seed data (Sprint 1):**
```typescript
// Ensure lesson 1 of Full-Stack and iOS are marked as free
const freeLessons = [
  'full-stack-lesson-1-intro',
  'ios-lesson-1-intro',
];
```

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/lessons/access.test.ts
import { GET } from '@/app/api/lessons/[id]/access/route';

describe('GET /api/lessons/:id/access', () => {
  it('returns canAccess: true for free lessons', async () => {
    const response = await GET({ params: { id: 'free-lesson-1' } });
    const data = await response.json();
    
    expect(data.canAccess).toBe(true);
    expect(data.reason).toBe('free_lesson');
  });
  
  it('returns canAccess: true for subscribed users', async () => {
    // Mock user with active subscription
    jest.spyOn(supabase.from('subscriptions'), 'select').mockResolvedValue({
      data: { status: 'active' },
      error: null,
    });
    
    const response = await GET({ params: { id: 'premium-lesson-1' } });
    const data = await response.json();
    
    expect(data.canAccess).toBe(true);
    expect(data.reason).toBe('subscribed');
  });
  
  it('returns canAccess: false for non-subscribers who completed 1+ lessons', async () => {
    // Mock user with no subscription
    jest.spyOn(supabase.from('subscriptions'), 'select').mockResolvedValue({
      data: null,
      error: null,
    });
    
    // Mock user has completed 1 lesson
    jest.spyOn(supabase.from('lesson_progress'), 'select').mockResolvedValue({
      data: [{ lesson_id: 'lesson-1' }],
      error: null,
    });
    
    const response = await GET({ params: { id: 'premium-lesson-2' } });
    const data = await response.json();
    
    expect(data.canAccess).toBe(false);
    expect(data.reason).toBe('free_trial_expired');
  });
});
```

**Manual Testing:**
1. **Test as free user (0 lessons completed):**
   - Navigate to lesson 1 → Should load (no paywall)
   - Navigate to lesson 2 → Should load (free trial)
   
2. **Test as free user (1 lesson completed):**
   - Navigate to lesson 1 → Should load
   - Navigate to lesson 2 → Paywall modal appears
   - Click "Subscribe Now" → Redirects to pricing page
   
3. **Test as subscribed user:**
   - Navigate to any lesson → Should load (no paywall)
   - Check navigation → "Premium" badge visible

**Accessibility Testing:**
- Use keyboard only (Tab, Enter, ESC)
- Test with screen reader (NVDA/JAWS)
- Verify ARIA labels and focus management

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/paywall-modal.png`  
**Prototype:** N/A  
**Design specs:**
- Modal: Centered, max-width 600px, backdrop blur
- Lock icon: Gray (#6B7280), 16px size
- "Subscribe Now" button: Primary color (purple), large size
- Premium badge: Small, purple background, white text

**User Flow:**
1. User completes free lesson → Navigates to lesson 2
2. Lesson page checks access → API returns `canAccess: false`
3. Paywall modal appears (overlay)
4. User reads benefits, clicks "Subscribe Now"
5. Redirects to pricing page → Stripe Checkout

**Copy:**
- Headline: "Unlock All Lessons"
- Subheading: "You've completed your free lesson! Subscribe to continue learning."
- CTA: "Subscribe Now"

---

## Risks & Mitigation

**Risk 1:** Users bypass paywall by manipulating client-side state  
**Mitigation:** Enforce access control on API routes (server-side). Client-side modal is UX only.

**Risk 2:** Free trial too restrictive (1 lesson not enough to evaluate platform)  
**Mitigation:** A/B test post-launch (1 vs 3 free lessons). Product Lead decision.

**Risk 3:** Paywall modal annoys users (modal fatigue)  
**Mitigation:** Only show paywall once per session (use localStorage flag). Allow dismissal.

**Risk 4:** Subscription status check slow (>1 second latency)  
**Mitigation:** Cache subscription status in React Query (5-minute cache). Use Supabase indexes.

---

## Dependencies

**Blocked by:**
- Story 3-02 (Stripe Webhooks) — Subscription status must be updated in database

**Blocks:**
- None (Story 3-04 can run in parallel)

---

## Notes

- **Estimated time:** 5 hours (2h API route, 2h modal component, 1h testing)
- **Free trial definition:** First lesson completed (not first lesson started)
- **Production considerations:**
  - A/B test free trial limit (1 vs 3 lessons)
  - Add analytics event: `paywall_viewed`, `paywall_dismissed`, `paywall_subscribe_clicked`
  - Consider offering annual subscription discount in paywall modal
- **Next action:** Once Story 3-03 is complete, proceed to Story 3-04 (Customer Portal)

---

**Reference Documentation:**
- Dialog Component (Radix UI): https://www.radix-ui.com/docs/primitives/components/dialog
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- React Query: https://tanstack.com/query/latest/docs/react/overview
