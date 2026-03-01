# Story 2-08: User Profile Page

**Sprint:** 2  
**Story Points:** 3  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (auth, database schema, design system)  
**Status:** Ready (can run parallel to Story 2-07)  

---

## User Story

As a **VibeEngineer learner**,  
I want to **view and edit my profile settings**,  
So that **I can manage my account, update preferences, and see my subscription status**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **User info displays** — Page shows email, name, avatar (if uploaded)
- [ ] **Subscription status shown** — Badge displays "Free" or "Premium" status
- [ ] **Settings editable** — User can toggle email notifications, dark mode preference
- [ ] **Profile update works** — User clicks "Save", profile updates in database
- [ ] **Password change** — User can change password (redirects to Supabase reset flow)
- [ ] **Logout works** — User clicks "Logout", session cleared, redirects to login page
- [ ] **Avatar upload (optional)** — User can upload profile picture (defer to Sprint 3 if needed)
- [ ] **Form validation** — Email/name fields validated, error messages shown

### Non-Functional Requirements

- [ ] **Performance:** Profile page loads <1 second (simple CRUD page)
- [ ] **Accessibility:** ARIA labels (`aria-label="User profile form"`)
- [ ] **Accessibility:** Keyboard navigation (tab through fields, enter to submit)
- [ ] **Responsive:** Form stacks on mobile (<768px), 2-column on desktop

### Definition of Done

- [ ] Code written and tested locally (profile page renders, form works)
- [ ] React Query hook implemented (`useUserProfile()`, `useUpdateProfile()`)
- [ ] Design system Input/Select components used
- [ ] Form validation in place (Zod or React Hook Form)
- [ ] Error boundary wraps profile page
- [ ] Manual QA completed (test on Chrome, Safari, iPhone)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**User Profile Page:**
```tsx
// app/profile/page.tsx
import { useUserProfile } from '@/hooks/useUserProfile';
import { useUpdateProfile } from '@/hooks/useUpdateProfile';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useState } from 'react';

export default function ProfilePage() {
  const { data: profile, isLoading } = useUserProfile();
  const updateProfile = useUpdateProfile();
  
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    email_notifications: profile?.email_notifications || false,
    dark_mode: profile?.dark_mode || false,
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(formData);
  };
  
  if (isLoading) return <ProfileSkeleton />;
  
  return (
    <main className="profile-page max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Profile Settings</h1>
      
      {/* Subscription Status */}
      <section className="subscription-status mb-8 p-6 bg-gray-50 dark:bg-gray-900 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-2">Subscription</h2>
            <p className="text-gray-600 dark:text-gray-400">
              {profile.has_subscription 
                ? 'You have full access to all lessons' 
                : 'You have access to 1 free lesson'}
            </p>
          </div>
          <Badge variant={profile.has_subscription ? 'success' : 'secondary'}>
            {profile.has_subscription ? 'Premium' : 'Free'}
          </Badge>
        </div>
        {!profile.has_subscription && (
          <Button 
            className="mt-4" 
            onClick={() => window.location.href = '/pricing'}
          >
            Upgrade to Premium
          </Button>
        )}
      </section>
      
      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-2">
            Name
          </label>
          <Input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your name"
          />
        </div>
        
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            disabled
            className="opacity-60"
          />
          <p className="text-xs text-gray-500 mt-1">
            Email cannot be changed. Contact support if needed.
          </p>
        </div>
        
        {/* Email Notifications Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <label htmlFor="email-notifications" className="block text-sm font-medium">
              Email Notifications
            </label>
            <p className="text-xs text-gray-500">
              Receive updates about new lessons and features
            </p>
          </div>
          <Switch
            id="email-notifications"
            checked={formData.email_notifications}
            onChange={(checked) => setFormData({ ...formData, email_notifications: checked })}
          />
        </div>
        
        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <label htmlFor="dark-mode" className="block text-sm font-medium">
              Dark Mode
            </label>
            <p className="text-xs text-gray-500">
              Use dark theme across the platform
            </p>
          </div>
          <Switch
            id="dark-mode"
            checked={formData.dark_mode}
            onChange={(checked) => setFormData({ ...formData, dark_mode: checked })}
          />
        </div>
        
        {/* Save Button */}
        <Button 
          type="submit" 
          disabled={updateProfile.isPending}
        >
          {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
      
      {/* Account Actions */}
      <section className="account-actions mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-semibold mb-4">Account Actions</h2>
        
        {/* Change Password */}
        <Button 
          variant="secondary" 
          onClick={() => window.location.href = '/auth/reset-password'}
          className="mb-4"
        >
          Change Password
        </Button>
        
        {/* Logout */}
        <Button 
          variant="outline" 
          onClick={handleLogout}
        >
          Logout
        </Button>
      </section>
    </main>
  );
}
```

---

### React Query Hooks

**Fetch User Profile:**
```ts
// app/hooks/useUserProfile.ts
import { useQuery } from '@tanstack/react-query';
import { fetchUserProfile } from '@/lib/api/profile';

export function useUserProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: fetchUserProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes (profile changes rarely)
  });
}
```

**Update User Profile:**
```ts
// app/hooks/useUpdateProfile.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUserProfile } from '@/lib/api/profile';
import { useToast } from '@/hooks/useToast';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const toast = useToast();
  
  return useMutation({
    mutationFn: (data: ProfileUpdateData) => updateUserProfile(data),
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile updated successfully');
    },
    
    onError: (error: Error) => {
      toast.error(`Failed to update profile: ${error.message}`);
    },
  });
}
```

---

### API Routes

**Fetch User Profile:**
```ts
// app/api/profile/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Fetch user profile
  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  // Check subscription status (from subscriptions table)
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single();
  
  return NextResponse.json({
    ...profile,
    has_subscription: !!subscription,
  });
}
```

**Update User Profile:**
```ts
// app/api/profile/route.ts (POST handler)
export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const body = await request.json();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Validate input
  const { name, email_notifications, dark_mode } = body;
  
  // Update profile
  const { error } = await supabase
    .from('user_profiles')
    .update({
      name,
      email_notifications,
      dark_mode,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ success: true });
}
```

---

### Logout Function

**handleLogout (Client-Side):**
```ts
// lib/auth.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export async function handleLogout() {
  const supabase = createClientComponentClient();
  
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    console.error('Logout failed:', error);
    return;
  }
  
  // Redirect to login page
  window.location.href = '/login';
}
```

---

### Form Validation (Zod)

**Zod Schema:**
```ts
// lib/validation/profile.ts
import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email_notifications: z.boolean(),
  dark_mode: z.boolean(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
```

**Use in Component:**
```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormData>({
  resolver: zodResolver(profileSchema),
  defaultValues: profile,
});
```

---

### Files to Create/Modify

**New Files:**
- `app/profile/page.tsx` — User profile page
- `app/profile/loading.tsx` — Skeleton UI
- `app/hooks/useUserProfile.ts` — React Query hook to fetch profile
- `app/hooks/useUpdateProfile.ts` — React Query mutation to update profile
- `app/api/profile/route.ts` — API routes (GET, POST)
- `lib/validation/profile.ts` — Zod schema for form validation
- `lib/auth.ts` — Logout function

**Modified Files:**
- `lib/api/profile.ts` — Add `fetchUserProfile()`, `updateUserProfile()` functions

---

### Testing Strategy

**Manual Testing Steps:**

1. **Profile Page Renders:**
   - Navigate to `/profile`
   - Page loads, shows name, email, subscription status
   - Free user sees "Free" badge, "Upgrade to Premium" button
   - Premium user sees "Premium" badge

2. **Update Name:**
   - Change name from "John Doe" to "Jane Doe"
   - Click "Save Changes"
   - Success toast appears: "Profile updated successfully"
   - Refresh page → Name persists ("Jane Doe")

3. **Toggle Email Notifications:**
   - Toggle "Email Notifications" switch
   - Click "Save Changes"
   - Setting saves to database
   - Refresh page → Switch stays toggled

4. **Toggle Dark Mode:**
   - Toggle "Dark Mode" switch
   - Page theme changes immediately (dark background)
   - Click "Save Changes"
   - Refresh page → Dark mode persists

5. **Change Password:**
   - Click "Change Password" button
   - Redirects to `/auth/reset-password` (Supabase flow)
   - User receives password reset email

6. **Logout:**
   - Click "Logout" button
   - Session cleared
   - Redirects to `/login` page
   - User cannot access protected pages

**Edge Cases to Test:**
- Name field empty → Show error "Name required"
- Name too short (<2 chars) → Show error "Name must be at least 2 characters"
- API fails → Show error toast, don't update UI
- User not logged in → Redirect to login page

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/profile.png`  
- Profile form in center (max-width 768px)
- Subscription status at top (badge + upgrade button)
- Settings toggles (email notifications, dark mode)
- Account actions at bottom (change password, logout)

**Design Specs (from UX Design doc, Section 5.3):**
- **Subscription badge (Free):** `#6B7280` (gray-500)
- **Subscription badge (Premium):** `#10B981` (green-500)
- **Input fields:** Design system Input component
- **Toggle switches:** Design system Switch component

---

## Risks & Mitigation

### Risk 1: Password Reset Flow Complex (Supabase)
**Impact:** Low — User confused by reset flow  
**Likelihood:** Low — Supabase handles flow  
**Mitigation:**
- Use Supabase built-in password reset flow
- Link to `/auth/reset-password` (already implemented in Sprint 1)
- Test reset flow end-to-end

### Risk 2: Dark Mode Toggle Doesn't Apply Immediately
**Impact:** Low — User doesn't see theme change  
**Likelihood:** Medium — Requires CSS re-render  
**Mitigation:**
- Use Tailwind dark mode (class-based)
- Toggle `dark` class on `<html>` element
- Use React Context for theme state

---

## Notes

### Open Questions:
- **Q:** Do we need avatar upload in MVP?  
  **A:** Nice-to-have, defer to Sprint 3. MVP uses initials avatar (default).

- **Q:** Do we need account deletion?  
  **A:** No, defer to Sprint 4 (GDPR compliance). Contact support for now.

### Future Enhancements:
- **Avatar upload** — Upload profile picture (Supabase Storage)
- **Account deletion** — GDPR compliance (delete all user data)
- **Two-factor authentication** — SMS/email 2FA (security feature)
- **API key management** — Generate API keys for external integrations

### Design System Components to Use:
- `Input` — Name field
- `Select` — (Future: language preference)
- `Switch` — Email notifications, dark mode
- `Button` — Save, change password, logout
- `Badge` — Subscription status

### Related Stories:
- **Story 3-01 (Stripe Checkout):** Subscription status displayed on profile page
- **Story 3-04 (Customer Portal):** Link to Stripe portal (manage subscription)

---

**Estimated Time:** 3-4 hours  
**Complexity:** Low (Simple CRUD page, form validation)  
**Confidence:** High (requirements clear, design system ready)

**Ready to Start:** ✅ Yes (Sprint 1 complete, can run parallel to Story 2-07)  
**Blockers:** None
