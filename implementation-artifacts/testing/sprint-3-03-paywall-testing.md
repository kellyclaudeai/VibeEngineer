# Story 3-03: Paywall Gate - Manual Testing Checklist

**Story:** Sprint 3-03 - Paywall Gate  
**Tester:** Amelia (Dev)  
**Test Date:** 2026-02-28  
**Status:** Ready for Testing  

---

## Test Environment Setup

### Prerequisites
- Local development server running (`npm run dev`)
- Database seeded with sample lessons
- At least 2 test accounts:
  1. **Free User** (no subscription)
  2. **Premium User** (active subscription)

### Test Accounts

**Free User:**
- Email: `free@test.com`
- Password: `TestPassword123!`
- Subscription Status: `free`

**Premium User:**
- Email: `premium@test.com`
- Password: `TestPassword123!`
- Subscription Status: `active`

---

## Test Cases

### 1. Access Control API (GET /api/lessons/[slug]/access)

#### Test 1.1: Unauthenticated User
- [ ] **Action:** Call API without authentication
- [ ] **Expected:** Returns `401 Unauthorized`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": false,
    "reason": "not_authenticated"
  }
  ```

#### Test 1.2: Free Lesson Access (Any User)
- [ ] **Action:** Free user accesses first lesson (is_free = true)
- [ ] **Expected:** Returns `200 OK` with `canAccess: true`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": true,
    "reason": "free_lesson",
    "lessonId": "..."
  }
  ```

#### Test 1.3: Premium User - All Lessons Accessible
- [ ] **Action:** Premium user accesses any lesson
- [ ] **Expected:** Returns `200 OK` with `canAccess: true`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": true,
    "reason": "premium_access",
    "lessonId": "...",
    "userRole": "premium",
    "subscriptionStatus": "active"
  }
  ```

#### Test 1.4: Free User - First Lesson (Before Completion)
- [ ] **Action:** Free user (0 lessons completed) accesses any premium lesson
- [ ] **Expected:** Returns `200 OK` with `canAccess: true`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": true,
    "reason": "free_trial_available",
    "lessonId": "...",
    "completedLessons": 0
  }
  ```

#### Test 1.5: Free User - After 1 Lesson Completed
- [ ] **Action:** Free user (1 lesson completed) tries to access 2nd premium lesson
- [ ] **Expected:** Returns `200 OK` with `canAccess: false`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": false,
    "reason": "free_trial_expired",
    "lessonId": "...",
    "completedLessons": 1,
    "userRole": "free",
    "subscriptionStatus": null
  }
  ```

---

### 2. Lesson Page Access Control

#### Test 2.1: Free User - Free Lesson Access
- [ ] **Action:** Navigate to `/lessons/intro-to-data-structures` (free lesson)
- [ ] **Expected:** Lesson content loads normally
- [ ] **Expected:** No paywall displayed

#### Test 2.2: Free User - First Premium Lesson (No Completions)
- [ ] **Action:** Navigate to `/lessons/time-complexity-big-o` (premium, 0 completions)
- [ ] **Expected:** Lesson content loads
- [ ] **Expected:** User can watch video and complete lesson

#### Test 2.3: Free User - Second Premium Lesson (1 Completion)
- [ ] **Action:** Complete 1 lesson, then navigate to another premium lesson
- [ ] **Expected:** Paywall gate page displays
- [ ] **Expected:** Cannot access lesson content
- [ ] **Expected:** See "You've completed your free lesson" message

#### Test 2.4: Premium User - All Lessons Accessible
- [ ] **Action:** Navigate to any lesson (free or premium)
- [ ] **Expected:** All lessons load without paywall
- [ ] **Expected:** Full access to all features

#### Test 2.5: Unauthenticated User
- [ ] **Action:** Navigate to any lesson without logging in
- [ ] **Expected:** Redirects to `/auth/login?redirect=/lessons/[slug]`

---

### 3. Paywall Modal Component

#### Test 3.1: Modal Displays Correctly
- [ ] **Action:** Trigger paywall (free user accessing 2nd premium lesson)
- [ ] **Expected:** PaywallGate full-page view displays
- [ ] **Verify:**
  - [ ] Lock icon visible
  - [ ] "Unlock All Lessons" heading
  - [ ] Pricing: $50/month
  - [ ] Benefits list (5 items with checkmarks)
  - [ ] "Upgrade to Premium" button
  - [ ] "Back to Dashboard" button
  - [ ] Trust badges (Stripe, cancel anytime)

#### Test 3.2: Upgrade Button Navigation
- [ ] **Action:** Click "Upgrade to Premium" button
- [ ] **Expected:** Navigates to `/pricing` page

#### Test 3.3: Back to Dashboard Button
- [ ] **Action:** Click "Back to Dashboard" button
- [ ] **Expected:** Navigates to `/dashboard` page

---

### 4. Lock Icons on Curriculum

#### Test 4.1: Free User - Lock Icons Display
- [ ] **Action:** Free user views track curriculum (`/tracks/full-stack`)
- [ ] **Verify:**
  - [ ] Free lessons: No lock icon
  - [ ] Premium lessons: Lock icon visible (top-right of card)
  - [ ] Premium badge visible on non-free lessons
  - [ ] Lock icon has `aria-label="Premium lesson - Subscription required"`

#### Test 4.2: Premium User - No Lock Icons
- [ ] **Action:** Premium user views track curriculum
- [ ] **Verify:**
  - [ ] No lock icons on any lessons
  - [ ] All lessons clickable
  - [ ] Premium badge still visible (informational)

#### Test 4.3: Lock Icon Click Behavior
- [ ] **Action:** Free user clicks on locked lesson card
- [ ] **Expected:** Click is prevented (cursor: not-allowed)
- [ ] **Expected:** No navigation occurs

---

### 5. Free Tier Identification

#### Test 5.1: First Lessons Marked as Free
- [ ] **Action:** Check database for `is_free = true` lessons
- [ ] **SQL Query:**
  ```sql
  SELECT slug, title, is_free, sequence
  FROM lessons
  WHERE is_free = true
  ORDER BY sequence;
  ```
- [ ] **Expected:** At least one lesson per track marked as free
- [ ] **Expected Free Lessons:**
  - [ ] `intro-to-data-structures` (Full-Stack, Foundations)
  - [ ] `react-fundamentals` (Full-Stack, Web Engineering)
  - [ ] `intro-to-databases` (Full-Stack, Backend Systems)
  - [ ] `swift-basics` (iOS, Swift Foundations)

#### Test 5.2: Free Lessons Accessible Without Subscription
- [ ] **Action:** Free user accesses all free lessons
- [ ] **Expected:** All free lessons load without paywall

---

### 6. Access Denied Page

#### Test 6.1: Access Denied Page Exists
- [ ] **Action:** Navigate to `/lessons/[slug]/access-denied`
- [ ] **Expected:** Page loads with friendly message
- [ ] **Verify:**
  - [ ] Lock icon
  - [ ] "Premium Content" heading
  - [ ] Benefits list
  - [ ] Pricing: $50/month
  - [ ] "Upgrade to Premium" button → `/pricing`
  - [ ] "Back to Dashboard" button → `/dashboard`

---

### 7. Edge Cases & Error Handling

#### Test 7.1: Invalid Lesson Slug
- [ ] **Action:** Call API with invalid slug `/api/lessons/nonexistent/access`
- [ ] **Expected:** Returns `404 Not Found`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": false,
    "reason": "lesson_not_found"
  }
  ```

#### Test 7.2: Server Error Handling
- [ ] **Action:** Temporarily break database connection, call API
- [ ] **Expected:** Returns `500 Internal Server Error`
- [ ] **Expected Response:**
  ```json
  {
    "canAccess": false,
    "reason": "server_error"
  }
  ```

#### Test 7.3: Race Condition - Complete Lesson While Viewing
- [ ] **Action:** Open 2 tabs, complete lesson in tab 1, navigate in tab 2
- [ ] **Expected:** Paywall appears on navigation in tab 2

#### Test 7.4: Admin User Access
- [ ] **Action:** Admin user accesses any lesson
- [ ] **Expected:** Full access (treated as premium)

---

### 8. Performance Testing

#### Test 8.1: Access Check Response Time
- [ ] **Action:** Measure API response time for access check
- [ ] **Expected:** < 300ms average response time
- [ ] **Tool:** Browser DevTools Network tab

#### Test 8.2: Lesson Page Load Time
- [ ] **Action:** Measure time from navigation to content display
- [ ] **Expected:** < 2 seconds on fast connection
- [ ] **Expected:** No blocking on access check

---

### 9. Accessibility Testing

#### Test 9.1: Keyboard Navigation
- [ ] **Action:** Navigate paywall modal using only keyboard
- [ ] **Expected:**
  - [ ] Tab key cycles through buttons
  - [ ] Enter key activates buttons
  - [ ] Focus visible on all interactive elements

#### Test 9.2: Screen Reader Compatibility
- [ ] **Action:** Use screen reader (NVDA/VoiceOver) on paywall
- [ ] **Expected:**
  - [ ] Lock icon announces "Premium lesson"
  - [ ] Buttons have clear labels
  - [ ] Benefits list is read in order

#### Test 9.3: Color Contrast
- [ ] **Action:** Check color contrast of paywall elements
- [ ] **Expected:** All text meets WCAG AA standards (4.5:1 ratio)

---

### 10. Mobile Responsiveness

#### Test 10.1: Paywall Modal on Mobile
- [ ] **Action:** View paywall on mobile viewport (320px width)
- [ ] **Expected:**
  - [ ] Content readable without horizontal scroll
  - [ ] Buttons stack vertically
  - [ ] Touch targets > 44x44px

#### Test 10.2: Lock Icons on Mobile
- [ ] **Action:** View curriculum on mobile
- [ ] **Expected:**
  - [ ] Lock icons visible and appropriately sized
  - [ ] Cards remain usable

---

## Test Results Summary

### Passed: ___/60

### Failed: ___/60

### Blocked: ___/60

---

## Issues Found

| # | Issue | Severity | Status |
|---|-------|----------|--------|
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

## Sign-Off

**Tester:** _________________________  
**Date:** _________________________  
**Approved for Merge:** ☐ Yes ☐ No  

**Notes:**
