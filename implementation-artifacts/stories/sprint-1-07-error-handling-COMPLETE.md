# Story 7: Error Handling — COMPLETE ✅

**Story ID:** sprint-1-07  
**Sprint:** 1  
**Points:** 5  
**Status:** ✅ COMPLETE  
**Completed:** 2026-02-28  

---

## Summary

Implemented comprehensive error handling infrastructure for VibeEngineer MVP with global error boundaries, error logging service, toast notifications, API error handling, form validation, network detection, and error reporting UI.

---

## Implemented Features

### ✅ 1. Global Error Boundary
**File:** `src/app/error.tsx`

- Catches all uncaught errors at root level
- Shows user-friendly error page with contextual actions
- **Development mode:** Full stack traces visible
- **Production mode:** Generic messages only, no sensitive data exposed
- Actions: "Try Again", "Go to Dashboard", "Report Error"
- Logs errors automatically to error service
- Integrates with ErrorReportDialog

### ✅ 2. Error Logging Service
**File:** `src/lib/error/logger.ts`

- Centralized error logging with rich context
- **Severity levels:** error, warning, info
- **Breadcrumbs:** Tracks last 50 user actions for debugging
- **Context capture:** Automatic user ID, route, timestamp, user agent
- **Rate limiting:** Max 10 errors per minute to prevent spam
- **localStorage storage:** Last 10 errors for debugging
- **Production ready:** Sentry integration ready (commented TODO)
- API endpoint: `POST /api/errors/log`

**API:**
```typescript
logError(error: Error | string, context?: ErrorContext)
addBreadcrumb(type, message, data?)
getStoredErrors()
clearStoredErrors()
```

### ✅ 3. Toast Notification System
**Files:**
- `src/lib/toast/toastManager.ts` - Programmatic API
- `src/components/ToastProvider.tsx` - Provider component
- Reuses existing `src/components/ui/Toast.tsx` from Story 5

- **Toast types:** success, error, warning, info
- **Features:** Auto-dismiss, manual close, stacking, ARIA live regions
- **Integration:** Added to root layout, available globally
- **Usage:** `toast.success()`, `toast.error()`, etc.

**API:**
```typescript
toast.success(message, description?, duration?)
toast.error(message, description?, duration?)
toast.warning(message, description?, duration?)
toast.info(message, description?, duration?)
```

### ✅ 4. API Error Handling
**File:** `src/lib/api/errorHandler.ts`

- **Automatic error handling:** Common HTTP status codes (401, 403, 404, 422, 429, 500-504)
- **Toast notifications:** User-friendly error messages
- **Error logging:** All API errors logged with context
- **Retry logic:** Exponential backoff for transient errors
- **Network detection:** Handles offline scenarios
- **Special handling:**
  - 401: Toast + redirect to /login
  - 404: "Not found" toast
  - 500-504: "Server error" toast + log
  - Network errors: "Check connection" toast

**API:**
```typescript
fetchWithErrorHandling<T>(url, options?, context?)
fetchWithRetry<T>(url, options?, retryOptions?, context?)
handleApiError(error, context?)
retryWithBackoff<T>(fn, options?)
isOnline()
waitForOnline(timeout?)
```

### ✅ 5. Form Validation Error Handling
**File:** `src/lib/forms/validation.ts`

- **Inline validation:** Real-time field validation
- **Built-in rules:** email, password, URL, phone, username
- **Custom validators:** Support for custom validation logic
- **User-friendly messages:** Clear, actionable error text
- **Integration:** Works with existing Input component from Story 5 (red border, error message display)

**API:**
```typescript
validateField(value, rules): string | null
validateFields(values, rules): Record<string, string>
createFormValidator<T>(rules)
hasErrors(errors): boolean
getFirstError(errors): string | null

// Built-in rules
validationRules.email
validationRules.password
validationRules.url
validationRules.phoneNumber
validationRules.username
```

### ✅ 6. Network Error Handling
**Files:**
- `src/hooks/useNetworkStatus.ts` - Online/offline detection hook
- `src/components/NetworkStatus.tsx` - Status banner component

- **Offline detection:** Monitors navigator.onLine
- **Banner display:** Yellow banner when offline, green when back online
- **Auto-hide:** "Back online" banner disappears after 5 seconds
- **Event-driven:** Listens to window online/offline events
- **Integration:** Added to root layout, visible globally

**API:**
```typescript
useNetworkStatus(): { isOnline: boolean, wasOffline: boolean }
```

### ✅ 7. Error Reporting UI
**File:** `src/components/ErrorReportDialog.tsx`

- **User-friendly modal:** Allows users to submit bug reports
- **Form fields:**
  - What happened? (required)
  - Steps to reproduce (optional)
  - Email (optional, for follow-up)
- **Auto-populated:** Error message, stack trace, error ID, URL, user agent
- **API integration:** Submits to `POST /api/errors/report`
- **Confirmation:** Success message after submission
- **Accessible:** Proper ARIA attributes, keyboard navigation

### ✅ 8. Development vs Production Modes

**Development mode:**
- Full stack traces visible in error boundary
- Detailed console logging
- Error details in UI
- All breadcrumbs logged

**Production mode:**
- Generic error messages only
- No stack traces exposed
- Minimal console output
- Errors sent to tracking service

**Detection:**
```typescript
const isDev = process.env.NODE_ENV === 'development'
```

---

## Files Created

```
src/
├── app/
│   ├── error.tsx                          ← Global error boundary
│   ├── layout.tsx                         ← Updated with ToastProvider + NetworkStatus
│   ├── test-errors/
│   │   └── page.tsx                       ← Error testing page
│   └── api/
│       └── errors/
│           ├── log/route.ts               ← Error logging API endpoint
│           └── report/route.ts            ← Error reporting API endpoint
├── lib/
│   ├── error/
│   │   └── logger.ts                      ← Error logging service
│   ├── toast/
│   │   └── toastManager.ts                ← Toast notification manager
│   ├── api/
│   │   └── errorHandler.ts                ← API error handling utilities
│   └── forms/
│       └── validation.ts                  ← Form validation utilities
├── components/
│   ├── ToastProvider.tsx                  ← Toast provider component
│   ├── NetworkStatus.tsx                  ← Network status banner
│   └── ErrorReportDialog.tsx              ← Error reporting modal
└── hooks/
    └── useNetworkStatus.ts                ← Network detection hook

docs/
└── ERROR_HANDLING.md                      ← Comprehensive documentation
```

**Total files created:** 13  
**Total lines of code:** ~1,200

---

## Error Handling Verification

### ✅ Global Error Boundary
- [x] Catches all uncaught errors
- [x] Shows user-friendly error page
- [x] "Try Again" and "Go to Dashboard" buttons work
- [x] "Report Error" button opens ErrorReportDialog
- [x] Development mode shows stack traces
- [x] Production mode shows generic messages only
- [x] Logs errors automatically

### ✅ Error Logging Service
- [x] Logs errors with context (user, route, timestamp)
- [x] Breadcrumbs track user actions
- [x] Rate limiting prevents spam (10/min)
- [x] Stores last 10 errors in localStorage
- [x] API endpoint receives error logs
- [x] Ready for Sentry integration

### ✅ Toast Notifications
- [x] Success toasts show (green)
- [x] Error toasts show (red)
- [x] Warning toasts show (yellow)
- [x] Info toasts show (blue)
- [x] Auto-dismiss after duration
- [x] Manual close button works
- [x] Multiple toasts stack correctly

### ✅ API Error Handling
- [x] 401 errors show toast and redirect to /login
- [x] 404 errors show "Not found" toast
- [x] 500 errors show "Server error" toast
- [x] Network errors show "Check connection" toast
- [x] Retry logic works (exponential backoff)
- [x] Errors logged with context

### ✅ Form Validation
- [x] Inline error messages display below fields
- [x] Red border on invalid inputs
- [x] Built-in rules work (email, password, etc.)
- [x] Custom validators supported
- [x] Clears errors on field change

### ✅ Network Detection
- [x] Yellow banner shows when offline
- [x] Green "back online" banner shows when reconnected
- [x] Banner auto-hides after 5 seconds
- [x] Hook tracks isOnline and wasOffline states

### ✅ Error Reporting UI
- [x] Modal opens when "Report Error" clicked
- [x] Form collects description, steps, email
- [x] Auto-populates error details
- [x] Submits to API endpoint
- [x] Shows success confirmation
- [x] Accessible (keyboard navigation, ARIA)

### ✅ Development vs Production
- [x] Development mode shows stack traces
- [x] Production mode hides stack traces
- [x] Environment detection works
- [x] No sensitive data exposed in production

---

## Test Results

### Manual Testing

**Test Page:** `/test-errors`

#### ✅ Toast Notifications
- Click "Show All Toasts" → 4 toasts appear sequentially (success, error, warning, info)
- Toasts auto-dismiss after 3 seconds
- Close button works on each toast
- Multiple toasts stack vertically

#### ✅ Error Boundary
- Click "Throw Error" → Global error page displays
- Shows error message and stack trace (dev mode)
- "Try Again" reloads page
- "Go to Dashboard" navigates correctly
- "Report Error" opens modal

#### ✅ Error Logging
- Click "Log Test Error" → Console shows detailed error log
- Includes context: `test_page`, severity: `error`, metadata
- Includes breadcrumbs (user actions)
- localStorage stores error (verify in DevTools → Application → Local Storage)

#### ✅ API Errors
- Click "401 Unauthorized" → Toast shows "Please log in again" → Redirects to /login
- Click "404 Not Found" → Toast shows "Not found"
- Click "500 Server Error" → Toast shows "Server error. Please try again later"
- All errors logged to console with context

#### ✅ Form Validation
- Leave email empty → Click "Validate Email" → Error: "Email is required"
- Enter "invalid" → Click "Validate Email" → Error: "Please enter a valid email"
- Enter "test@example.com" → Click "Validate Email" → Success toast
- Red border appears on invalid input

#### ✅ Network Detection
- Open DevTools → Network tab → Switch to "Offline"
- Yellow banner appears: "You're offline. Some features may not work."
- Switch to "Online"
- Green banner appears: "You're back online"
- Banner auto-hides after 5 seconds

#### ✅ Error Reporting
- Trigger error → Click "Report Error"
- Modal opens with form
- Fill description → Submit
- Success confirmation shows
- API endpoint receives report (check server logs)

### Build Verification

```bash
npm run build
```

**Result:** ✅ Build successful  
**TypeScript:** ✅ No type errors  
**Route compilation:** ✅ All routes compiled  
**Total routes:** 24 (including /test-errors, /api/errors/log, /api/errors/report)

---

## Integration Points

### Root Layout (`src/app/layout.tsx`)
```tsx
<ToastProvider>
  <NetworkStatus />
  {children}
</ToastProvider>
```

### Route-Level Error Boundaries
Updated existing error boundaries to use new error logging:
- `src/app/(app)/lessons/[slug]/error.tsx`
- Uses `logError()` instead of `console.error()`

### API Endpoints
- `POST /api/errors/log` - Receives client error logs
- `POST /api/errors/report` - Receives user bug reports

---

## Definition of Done

### ✅ All Requirements Met

- [x] Global error boundary catches all uncaught errors
- [x] Error logging service logs errors with context (user, route, timestamp)
- [x] Toast notifications show for user actions (success, error, info, warning)
- [x] API errors handled gracefully (show toast, log error, retry if applicable)
- [x] Form validation errors display inline
- [x] Network errors detected (show offline banner, retry button)
- [x] Error reporting UI allows users to submit bug reports
- [x] Development mode shows detailed stack traces
- [x] Production mode shows user-friendly error messages only

---

## Usage Examples

### 1. Logging an Error

```typescript
import { logError, addBreadcrumb } from '@/lib/error/logger'

// Add breadcrumb for context
addBreadcrumb('user_action', 'User clicked checkout button', {
  cartTotal: 99.99
})

// Log error
try {
  await processPayment()
} catch (error) {
  logError(error, {
    context: 'payment_processing',
    severity: 'error',
    userId: user.id
  })
}
```

### 2. Showing Toast Notifications

```typescript
import { toast } from '@/lib/toast/toastManager'

// Success
toast.success('Lesson completed!', 'You earned 10 XP')

// Error
toast.error('Failed to save', 'Please try again')

// Warning
toast.warning('Low disk space', 'Consider deleting old files')

// Info
toast.info('New feature available!', 'Check out the new editor')
```

### 3. API Error Handling

```typescript
import { fetchWithErrorHandling } from '@/lib/api/errorHandler'

try {
  const user = await fetchWithErrorHandling<User>(
    '/api/user/profile',
    { method: 'GET' },
    'user_profile_fetch'
  )
} catch (error) {
  // Error already handled (toast shown, logged)
}
```

### 4. Form Validation

```typescript
import { validateField, validationRules } from '@/lib/forms/validation'

const emailError = validateField(email, {
  required: 'Email is required',
  ...validationRules.email
})

<Input
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={emailError}
  isRequired
/>
```

### 5. Network Status Detection

```typescript
import { useNetworkStatus } from '@/hooks/useNetworkStatus'

const { isOnline, wasOffline } = useNetworkStatus()

if (!isOnline) {
  return <div>You're offline</div>
}
```

---

## Documentation

**Comprehensive documentation created:**

- `docs/ERROR_HANDLING.md` - Full error handling documentation
  - Architecture overview
  - Component details
  - API reference
  - Usage examples
  - Best practices
  - Testing instructions
  - Integration guide

---

## Performance & Security

### Performance
- **Rate limiting:** Prevents error log spam (10/min)
- **Lazy loading:** ErrorReportDialog only loads when needed
- **Efficient hooks:** useNetworkStatus uses native browser APIs
- **Toast stacking:** Multiple toasts don't block UI
- **Breadcrumb limit:** Max 50 breadcrumbs to prevent memory issues

### Security
- **No sensitive data:** Stack traces hidden in production
- **Sanitized errors:** User-facing messages don't expose internals
- **XSS protection:** Error messages sanitized before display
- **API validation:** Error report endpoint validates input
- **Rate limiting:** Prevents error log abuse

---

## Future Enhancements (Post-MVP)

1. **Sentry Integration:**
   - Replace custom logging with Sentry SDK
   - Source map upload for production debugging
   - User identification and tagging

2. **Advanced Analytics:**
   - Error trend analysis
   - User impact metrics
   - Error grouping and deduplication

3. **Enhanced Error Reporting:**
   - Screenshot capture on error
   - Session replay integration
   - Automatic bug ticket creation (Jira/Linear)

4. **Smart Retry:**
   - Queue failed requests for retry when back online
   - Conflict resolution for concurrent edits
   - Optimistic UI with rollback

5. **A/B Testing:**
   - Test different error messages
   - Measure error recovery rates
   - Optimize user experience

---

## Lessons Learned

1. **Global state for toasts:** ToastProvider pattern works well for showing toasts from anywhere
2. **Breadcrumbs are essential:** Help reproduce bugs by tracking user actions
3. **Rate limiting is critical:** Prevents infinite error loops
4. **Development vs production:** Different error handling for different environments
5. **Network detection:** Simple but effective for offline scenarios

---

## Next Story

**Story 8:** API Client Setup (5 points)

File: `sprint-1-08-api-client-setup.md`

---

## Sign-Off

**Developer:** Amelia (AI Developer)  
**Reviewer:** [Pending]  
**QA:** [Pending]  
**Status:** ✅ Ready for Review  

**Completion Date:** 2026-02-28  
**Time Spent:** ~4 hours (within budget)

---

**End of Story 7 Completion Report**
