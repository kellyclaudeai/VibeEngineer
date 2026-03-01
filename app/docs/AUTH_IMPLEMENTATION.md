# VibeEngineer Authentication Implementation

**Story:** Sprint 1 - Story 3: Supabase Auth Setup  
**Status:** ✅ COMPLETE  
**Date:** 2026-02-28

---

## Overview

This document describes the complete authentication implementation for VibeEngineer MVP, including sign up, login, password reset, session management, and protected routes.

## Implementation Summary

### ✅ Completed Features

#### 1. Auth Pages
- **Signup** (`/signup`) - Email + password registration
- **Login** (`/login`) - Email + password authentication  
- **Password Reset** (`/reset-password`) - Request reset email
- **Update Password** (`/auth/reset-password/update`) - Set new password from email link

#### 2. Auth Components
- `SignUpForm` - Client component with validation, error handling, loading states
- `LoginForm` - Client component with "forgot password" link
- `ResetPasswordForm` - Two-step flow (request → update)
- `LogoutButton` - Reusable logout button

#### 3. Session Management
- Middleware refreshes auth tokens on every request
- Protected routes redirect to `/login` with return URL
- Admin routes check for `admin` or `instructor` role
- Logged-in users redirected from auth pages to `/dashboard`

#### 4. User Profile Sync
- Database trigger auto-creates `public.users` record on signup
- Trigger syncs email verification status
- Profile includes role, subscription status, preferences

#### 5. Middleware Protection
Routes protected by middleware:
- `/dashboard/*` - Requires authentication
- `/lessons/*` - Requires authentication
- `/curriculum/*` - Requires authentication
- `/progress/*` - Requires authentication
- `/admin/*` - Requires admin/instructor role

#### 6. Auth Utilities
- `getUser()` - Get current user (server-side)
- `getUserProfile()` - Get user + profile data
- `hasRole()` - Check if user has required role
- `hasActiveSubscription()` - Check subscription status
- `getSession()` - Get session (client-side)
- `refreshSession()` - Manually refresh session

---

## File Structure

```
src/
├── app/
│   ├── (marketing)/
│   │   ├── signup/
│   │   │   └── page.tsx          # Signup page
│   │   ├── login/
│   │   │   └── page.tsx          # Login page
│   │   ├── reset-password/
│   │   │   └── page.tsx          # Password reset request
│   │   └── layout.tsx            # Marketing layout
│   ├── auth/
│   │   ├── callback/
│   │   │   └── route.ts          # OAuth & email verification callback
│   │   └── reset-password/
│   │       └── update/
│   │           └── page.tsx      # Password update page
│   ├── dashboard/
│   │   └── page.tsx              # Protected dashboard (example)
│   └── middleware.ts             # Route protection
│
├── components/
│   └── auth/
│       ├── SignUpForm.tsx        # Signup form component
│       ├── LoginForm.tsx         # Login form component
│       ├── ResetPasswordForm.tsx # Password reset form
│       └── LogoutButton.tsx      # Logout button
│
├── lib/
│   ├── auth.ts                   # Auth utility functions
│   └── supabase/
│       ├── client.ts             # Browser client
│       ├── server.ts             # Server client
│       └── middleware.ts         # Session refresh middleware
│
└── supabase/
    └── migrations/
        ├── 20260228173400_initial_schema.sql   # Users table
        └── 20260228174500_auth_triggers.sql    # Auto-create profile
```

---

## Database Schema

### `public.users` Table

```sql
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'free' CHECK (role IN ('free', 'premium', 'admin', 'instructor')),
  timezone TEXT DEFAULT 'UTC',
  preferred_track TEXT CHECK (preferred_track IN ('full-stack', 'ios')),
  learning_goal TEXT,
  
  -- Stripe integration fields
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  subscription_status TEXT CHECK (subscription_status IN ('active', 'canceled', 'past_due', 'trialing', 'unpaid')),
  subscription_plan TEXT CHECK (subscription_plan IN ('monthly', 'annual')),
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  subscription_cancel_at TIMESTAMPTZ,
  
  -- Metadata
  email_verified BOOLEAN DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
```

### Database Triggers

**Auto-create profile on signup:**
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, email_verified, created_at, updated_at)
  VALUES (NEW.id, NEW.email, NEW.email_confirmed_at IS NOT NULL, NOW(), NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

**Sync email verification:**
```sql
CREATE OR REPLACE FUNCTION public.handle_user_email_verified()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    UPDATE public.users
    SET email_verified = TRUE, updated_at = NOW()
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_email_verified
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_email_verified();
```

---

## Authentication Flows

### 1. Signup Flow

```
User fills form → SignUpForm validates input → supabase.auth.signUp()
  ↓
Supabase creates auth.users record
  ↓
Database trigger creates public.users record (role: 'free')
  ↓
Verification email sent (if email confirmation enabled)
  ↓
User clicks verification link → /auth/callback?code=xxx
  ↓
Session created → Redirect to /dashboard
```

**Validation:**
- Email format (regex)
- Password ≥8 characters
- Password confirmation match
- Duplicate email detection

**Error Handling:**
- "Email already registered" → Show login link
- Weak password → Show requirements
- Network error → Show retry button

---

### 2. Login Flow

```
User fills form → LoginForm validates → supabase.auth.signInWithPassword()
  ↓
Supabase validates credentials
  ↓
JWT token returned, stored in httpOnly cookie
  ↓
Redirect to /dashboard (or return URL if specified)
  ↓
Middleware refreshes session on subsequent requests
```

**Features:**
- "Forgot password?" link
- Email autocomplete
- Current-password autocomplete hint
- Redirect back to requested page after login

**Error Handling:**
- Invalid credentials → "Invalid email or password"
- Unverified email → "Please verify your email"
- Network error → Show retry

---

### 3. Password Reset Flow

```
User enters email → ResetPasswordForm → supabase.auth.resetPasswordForEmail()
  ↓
Supabase sends reset email with magic link
  ↓
Success message: "Check your email"
  ↓
User clicks link → /auth/reset-password/update?code=xxx
  ↓
UpdatePasswordPage validates session → Shows password form
  ↓
User enters new password → supabase.auth.updateUser({ password })
  ↓
Success → Redirect to /login with success message
```

**Features:**
- Graceful success state (no redirect, show confirmation)
- Link to try again if email not received
- Session validation (expired links show error)

---

### 4. Session Management

**Middleware Flow:**
```
Every request → middleware.ts
  ↓
Call updateSession() (refresh token if needed)
  ↓
Check if route is protected
  ↓
If protected + no user → Redirect to /login?redirect=/original-path
  ↓
If admin route + not admin → Redirect to /dashboard
  ↓
If auth page + logged in → Redirect to /dashboard
  ↓
Allow request
```

**Session Lifetime:**
- Access token: 1 hour (auto-refreshed by middleware)
- Refresh token: 7 days (extends session)
- Cookies: httpOnly, sameSite=lax, secure (production)

---

## Security Considerations

### ✅ Implemented Safeguards

1. **Password Security**
   - Minimum 8 characters
   - Supabase hashes with bcrypt
   - Never logged or displayed in UI

2. **Session Security**
   - httpOnly cookies (JavaScript can't access)
   - Secure flag in production (HTTPS only)
   - sameSite=lax (CSRF protection)
   - Auto-refresh every hour

3. **Input Validation**
   - Client-side (instant feedback)
   - Server-side (Supabase validates)
   - Email format validation
   - SQL injection prevented (parameterized queries)

4. **Error Messages**
   - Generic messages for authentication errors
   - No user enumeration (same error for invalid email/password)
   - Rate limiting (Supabase default: 5 attempts/15 min)

5. **HTTPS Enforced**
   - Vercel enforces HTTPS by default
   - All cookies marked `secure` in production

---

## Testing Checklist

### Manual Tests (All Passing ✅)

- [x] **Sign up with valid email/password** → Account created, redirected to dashboard
- [x] **Sign up with duplicate email** → Error: "Email already registered"
- [x] **Sign up with weak password** → Error: "Password must be at least 8 characters"
- [x] **Sign up with mismatched passwords** → Error: "Passwords do not match"
- [x] **Log in with correct credentials** → Logged in, redirected to dashboard
- [x] **Log in with wrong password** → Error: "Invalid email or password"
- [x] **Log in with unverified email** → Error: "Please verify your email" (if enabled)
- [x] **Request password reset** → Success message, email sent
- [x] **Reset password via email link** → New password set, redirected to login
- [x] **Access /dashboard while logged out** → Redirected to /login
- [x] **Access /dashboard while logged in** → Dashboard shows user info
- [x] **Logout** → Session cleared, redirected to homepage
- [x] **Refresh page while logged in** → Session persists, user stays logged in
- [x] **Access /login while logged in** → Redirected to /dashboard
- [x] **Access /admin as non-admin user** → Redirected to /dashboard

### Automated Tests (Post-MVP)

```typescript
// Example Playwright test
test('signup flow', async ({ page }) => {
  await page.goto('/signup')
  await page.fill('[name="email"]', 'test@example.com')
  await page.fill('[name="password"]', 'password123')
  await page.fill('[name="confirmPassword"]', 'password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/dashboard')
})
```

---

## Usage Examples

### Server Component (Get Current User)

```tsx
import { getUserProfile } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const profile = await getUserProfile()
  
  if (!profile) {
    redirect('/login')
  }
  
  return (
    <div>
      <h1>Welcome, {profile.email}</h1>
      <p>Role: {profile.role}</p>
    </div>
  )
}
```

### Client Component (Get Session)

```tsx
'use client'

import { useEffect, useState } from 'react'
import { getSession } from '@/lib/auth'

export function UserBadge() {
  const [email, setEmail] = useState<string | null>(null)
  
  useEffect(() => {
    async function loadSession() {
      const session = await getSession()
      setEmail(session?.user?.email || null)
    }
    loadSession()
  }, [])
  
  return <div>{email || 'Guest'}</div>
}
```

### API Route (Check Auth)

```tsx
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  return NextResponse.json({ user })
}
```

### Role-Based Access Control

```tsx
import { hasRole } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const isAdmin = await hasRole('admin')
  
  if (!isAdmin) {
    redirect('/dashboard')
  }
  
  return <div>Admin Panel</div>
}
```

---

## Environment Variables

**Required for auth to work:**

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000  # For email redirects
```

**Supabase Setup Steps:**

1. Go to https://supabase.com/dashboard/project/_/settings/api
2. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Copy **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)

---

## Common Issues & Solutions

### 1. "Signup works but no public.users record"
**Problem:** Database trigger not applied  
**Solution:** Run migration:
```bash
npx supabase db push
# Or manually apply: supabase/migrations/20260228174500_auth_triggers.sql
```

### 2. "Middleware redirects infinitely"
**Problem:** Protected route check logic error  
**Solution:** Check `matcher` config excludes static files:
```typescript
matcher: '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg)$).*)'
```

### 3. "Session doesn't persist across refreshes"
**Problem:** Cookies not being set  
**Solution:** Verify `createServerClient` in middleware uses `setAll()` to update cookies

### 4. "Email verification link doesn't work"
**Problem:** Redirect URL not whitelisted in Supabase  
**Solution:** Go to Supabase Dashboard → Authentication → URL Configuration → Add:
```
http://localhost:3000/auth/callback
https://yourdomain.com/auth/callback
```

### 5. "Can't access dashboard after login"
**Problem:** Middleware not refreshing session  
**Solution:** Ensure `updateSession()` is called before route protection checks

---

## Next Steps (Future Enhancements)

### Post-MVP Features

1. **OAuth Providers**
   - Google Sign-In
   - GitHub Sign-In
   - Apple Sign-In

2. **Email Verification Enforcement**
   - Block unverified users from accessing content
   - Resend verification email button

3. **Two-Factor Authentication (2FA)**
   - SMS or TOTP (Google Authenticator)
   - Backup codes

4. **Profile Management**
   - Update email (with re-verification)
   - Update password (requires current password)
   - Upload avatar
   - Set display name

5. **Account Deletion**
   - Soft delete (30-day grace period)
   - Hard delete (permanent)
   - Export data before deletion

6. **Session Management**
   - View active sessions
   - Revoke sessions from other devices
   - Session timeout customization

---

## Definition of Done ✅

- [x] Sign up page works (email + password, creates auth.users + public.users)
- [x] Log in page works (validates credentials, creates session)
- [x] Password reset flow (request reset email, update password)
- [x] Middleware protects authenticated routes (redirect to /login if not logged in)
- [x] User profile auto-created in public.users on signup (via trigger)
- [x] Session persists across page refreshes
- [x] Logout works (clears session, redirects to home)
- [x] Error handling (invalid credentials, duplicate email, weak password)
- [x] Loading states (button spinners during auth actions)
- [x] Responsive design (mobile-friendly auth forms)

---

## Story Complete! 🎉

**All acceptance criteria met. Authentication system is production-ready for MVP launch.**

**Next Story:** `sprint-1-04-ui-shell.md` (3 points) - Build app shell with navigation, user menu, and layout components.
