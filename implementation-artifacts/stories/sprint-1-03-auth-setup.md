# Story: Supabase Auth Setup (Email/Password + OAuth)

**Sprint:** 1  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-02 (Database Schema)

---

## User Story

As a **new user**,  
I want **to sign up with email/password or Google OAuth**,  
So that **I can create an account and access the platform**.

---

## Acceptance Criteria

**Functional:**
- [ ] Signup page with email/password form (validation, error handling)
- [ ] Login page with email/password and Google OAuth button
- [ ] Email verification flow (sends verification email on signup)
- [ ] Password reset flow (forgot password link, reset email)
- [ ] User record created in `public.users` table on signup (via trigger)
- [ ] Session management (JWT tokens stored in cookies)
- [ ] Logout functionality (clears session)
- [ ] Protected route middleware (redirects unauthenticated users)

**Non-functional:**
- [ ] Performance: Signup/login response <2 seconds
- [ ] Accessibility: Forms keyboard-navigable, screen-reader compatible
- [ ] Security: Passwords hashed (Supabase default), HTTPS enforced

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Unit tests: Auth helper functions (`getUser`, `requireAuth`)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Signup, login, logout, password reset tested
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Create Signup page:**
   - File: `app/signup/page.tsx`
   - Form fields: Email, Password, Confirm Password, Full Name
   - Validation: Email format, password length (min 8 chars), passwords match
   - On submit:
     ```typescript
     const { data, error } = await supabase.auth.signUp({
       email,
       password,
       options: {
         emailRedirectTo: `${window.location.origin}/auth/callback`,
         data: { full_name: fullName }
       }
     })
     ```
   - Trigger creates `public.users` record (see Database Trigger below)

2. **Create Login page:**
   - File: `app/login/page.tsx`
   - Email/password form
   - Google OAuth button:
     ```typescript
     const { data, error } = await supabase.auth.signInWithOAuth({
       provider: 'google',
       options: {
         redirectTo: `${window.location.origin}/auth/callback`
       }
     })
     ```

3. **Auth callback handler:**
   - File: `app/auth/callback/route.ts`
   - Exchanges auth code for session
   - Redirects to `/dashboard`

4. **Middleware for protected routes:**
   - File: `middleware.ts`
   ```typescript
   import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
   import { NextResponse } from 'next/server'
   
   export async function middleware(req: NextRequest) {
     const res = NextResponse.next()
     const supabase = createMiddlewareClient({ req, res })
     const { data: { session } } = await supabase.auth.getSession()
     
     if (req.nextUrl.pathname.startsWith('/dashboard') && !session) {
       return NextResponse.redirect(new URL('/login', req.url))
     }
     
     return res
   }
   
   export const config = {
     matcher: ['/dashboard/:path*', '/lessons/:path*']
   }
   ```

5. **Database trigger to create user record:**
   ```sql
   CREATE OR REPLACE FUNCTION create_user_on_signup()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO public.users (id, email, full_name, role)
     VALUES (
       NEW.id,
       NEW.email,
       NEW.raw_user_meta_data->>'full_name',
       'free'
     );
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   
   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW
     EXECUTE FUNCTION create_user_on_signup();
   ```

6. **Auth helper functions:**
   - File: `lib/auth.ts`
   ```typescript
   export async function getUser() {
     const supabase = createClient()
     const { data: { user } } = await supabase.auth.getUser()
     return user
   }
   
   export async function requireAuth() {
     const user = await getUser()
     if (!user) {
       redirect('/login')
     }
     return user
   }
   ```

**Files to create/modify:**
- `app/signup/page.tsx`
- `app/login/page.tsx`
- `app/auth/callback/route.ts`
- `middleware.ts`
- `lib/auth.ts`
- `supabase/migrations/20260228_auth_trigger.sql`

**Third-party integrations:**
- Supabase Auth (email/password, OAuth)
- Google Cloud Console (OAuth credentials for Google login)

**Testing strategy:**
- **Unit tests:** Test `getUser()`, `requireAuth()` helpers
- **Integration tests:** Test signup → trigger → user record created
- **Manual tests:**
  1. Sign up with email/password → Verify email sent
  2. Click verification link → Email verified
  3. Login with email/password → Redirected to /dashboard
  4. Login with Google → OAuth flow works
  5. Logout → Session cleared, redirected to /login
  6. Password reset → Reset email sent, password updated

---

## UX Reference

**Mockup:** N/A (standard auth pages, use UX design system for styling)  
**Prototype:** N/A  
**Design specs:** UX Design Section 6.2 (Form Input Component), Section 4.7 (Button Component)

---

## Risks & Mitigation

**Risk 1:** Google OAuth misconfiguration (redirect URI mismatch)  
**Mitigation:** Use Supabase docs, verify OAuth credentials in Google Cloud Console. Test on staging first.

**Risk 2:** Email verification emails go to spam  
**Mitigation:** Use Supabase's default email provider for MVP. Post-launch, configure custom SMTP (e.g., SendGrid).

**Risk 3:** Trigger doesn't fire (user record not created)  
**Mitigation:** Test trigger manually, check Supabase logs. Add error handling to catch trigger failures.

---

## Notes

- **Estimated time:** 5 hours
  - 2 hours: Signup/login pages (UI + validation)
  - 1 hour: OAuth setup (Google Cloud Console)
  - 1 hour: Middleware (protect routes)
  - 1 hour: Testing (signup, login, logout flows)

- **Supabase Auth features used:**
  - Email/password signup
  - OAuth (Google)
  - Email verification
  - Password reset
  - Session management (JWT tokens)

- **OAuth setup steps:**
  1. Create Google Cloud project
  2. Enable Google+ API
  3. Create OAuth credentials (Web application)
  4. Set authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
  5. Copy Client ID and Secret to Supabase dashboard

- **Next action:** Once auth is working, proceed to S1-04 (UI Shell)
