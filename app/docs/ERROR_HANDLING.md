# Error Handling Documentation

**Version:** 1.0  
**Date:** 2026-02-28  
**Status:** Production Ready

---

## Overview

VibeEngineer implements comprehensive error handling with:

- **Global error boundary** - Catches all uncaught errors
- **Error logging service** - Centralized logging with context
- **Toast notifications** - User-friendly feedback
- **API error handling** - Automatic retry and error messages
- **Form validation** - Inline validation with helpful messages
- **Network detection** - Offline/online status banner
- **Error reporting** - Users can submit bug reports

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    APPLICATION CODE                      │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   UI/Forms   │  │  API Calls   │  │  Components  │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                  │                  │          │
│         ▼                  ▼                  ▼          │
│  ┌──────────────────────────────────────────────────┐  │
│  │         ERROR HANDLING LAYER                      │  │
│  │  • Toast Notifications                            │  │
│  │  • Error Logging                                  │  │
│  │  • API Error Handler                              │  │
│  │  • Form Validation                                │  │
│  │  • Network Status                                 │  │
│  └──────────────────────────────────────────────────┘  │
│         │                                                │
│         ▼                                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │         GLOBAL ERROR BOUNDARY                     │  │
│  │  • Catches uncaught errors                        │  │
│  │  • Shows error page                               │  │
│  │  • Logs to service                                │  │
│  └──────────────────────────────────────────────────┘  │
│                                                           │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
              ┌──────────────────┐
              │  Error Tracking   │
              │  (Sentry / API)   │
              └──────────────────┘
```

---

## Components

### 1. Global Error Boundary

**File:** `src/app/error.tsx`

Catches all uncaught errors in the application.

**Features:**
- Shows user-friendly error page
- Logs error with context
- Retry button to attempt recovery
- "Go to Dashboard" fallback
- "Report Error" button (production only)
- Development mode: Shows full stack trace
- Production mode: Generic message only

**Usage:**
Automatically active at the root level. Next.js will catch errors and render this component.

---

### 2. Error Logging Service

**File:** `src/lib/error/logger.ts`

Centralized error logging with context, breadcrumbs, and rate limiting.

**Features:**
- Log errors with severity levels (error, warning, info)
- Automatic context capture (user, route, timestamp)
- Breadcrumbs for debugging (last 50 actions)
- Rate limiting (10 errors per minute)
- localStorage storage (last 10 errors for debugging)
- Sentry integration ready

**Usage:**

```typescript
import { logError, addBreadcrumb } from '@/lib/error/logger'

// Log an error
logError(new Error('Something went wrong'), {
  context: 'payment_processing',
  severity: 'error',
  userId: user.id,
  metadata: { orderId: '12345' }
})

// Add breadcrumb for context
addBreadcrumb('user_action', 'User clicked checkout button', {
  cartTotal: 99.99
})
```

**API:**

```typescript
// Log error
logError(error: Error | string, context?: ErrorContext): void

// Add breadcrumb
addBreadcrumb(
  type: 'navigation' | 'user_action' | 'api_call' | 'console',
  message: string,
  data?: Record<string, any>
): void

// Get stored errors (for debugging)
getStoredErrors(): any[]

// Clear stored errors
clearStoredErrors(): void
```

---

### 3. Toast Notification System

**Files:**
- `src/lib/toast/toastManager.ts` - Toast API
- `src/components/ToastProvider.tsx` - Toast provider component
- `src/components/ui/Toast.tsx` - Toast component

**Features:**
- Four types: success, error, warning, info
- Auto-dismiss after duration
- Manual close button
- Stacking (multiple toasts)
- Accessible (ARIA live regions)

**Usage:**

```typescript
import { toast } from '@/lib/toast/toastManager'

// Show success toast
toast.success('Lesson completed!', 'You earned 10 XP')

// Show error toast
toast.error('Failed to save', 'Please try again')

// Show warning toast
toast.warning('Low disk space', 'Consider deleting old files')

// Show info toast
toast.info('New feature', 'Check out the new editor!')

// Custom duration (default 3000ms)
toast.success('Saved!', undefined, 5000)
```

**Setup:**

The `ToastProvider` is already added to the root layout:

```tsx
// src/app/layout.tsx
<ToastProvider>
  {children}
</ToastProvider>
```

---

### 4. API Error Handling

**File:** `src/lib/api/errorHandler.ts`

Utilities for handling API errors with automatic retry logic.

**Features:**
- Automatic error handling for common HTTP errors
- Toast notifications for user-facing errors
- Error logging
- Exponential backoff retry logic
- Network status detection

**Usage:**

```typescript
import {
  fetchWithErrorHandling,
  fetchWithRetry,
  handleApiError,
  retryWithBackoff
} from '@/lib/api/errorHandler'

// Fetch with automatic error handling
const data = await fetchWithErrorHandling<User>(
  '/api/user/profile',
  { method: 'GET' },
  'user_profile'
)

// Fetch with automatic retry (for transient errors)
const lessons = await fetchWithRetry<Lesson[]>(
  '/api/lessons',
  { method: 'GET' },
  { maxRetries: 3, initialDelay: 1000 },
  'lessons_fetch'
)

// Custom retry logic
const result = await retryWithBackoff(
  async () => {
    const res = await fetch('/api/data')
    if (!res.ok) throw new Error('Failed')
    return res.json()
  },
  {
    maxRetries: 5,
    initialDelay: 2000,
    maxDelay: 30000,
    shouldRetry: (error) => error.status >= 500
  }
)
```

**Error Handling by Status Code:**

| Status | Action |
|--------|--------|
| 401 | Show toast → Redirect to login |
| 403 | Show "Access denied" toast |
| 404 | Show "Not found" toast |
| 422 | Show validation error toast |
| 429 | Show "Too many requests" toast |
| 500-504 | Show "Server error" toast + log |
| Network error | Show "Network error" toast |

---

### 5. Form Validation

**File:** `src/lib/forms/validation.ts`

Reusable validation functions for forms.

**Features:**
- Inline validation
- Common validation rules (email, password, URL, etc.)
- Custom validation functions
- User-friendly error messages

**Usage:**

```typescript
import {
  validateField,
  validateFields,
  validationRules,
  createFormValidator
} from '@/lib/forms/validation'

// Single field validation
const emailError = validateField(email, {
  required: 'Email is required',
  ...validationRules.email
})

// Multiple fields validation
const errors = validateFields(
  { email, password },
  {
    email: { required: true, ...validationRules.email },
    password: { required: true, ...validationRules.password }
  }
)

// Create form validator
const validator = createFormValidator({
  email: { required: true, ...validationRules.email },
  password: { required: true, ...validationRules.password },
  username: validationRules.username
})

const errors = validator.validate(formData)
const fieldError = validator.validateField('email', email)
```

**Built-in Rules:**

```typescript
validationRules.email       // Valid email format
validationRules.password    // 8+ chars, uppercase, lowercase, number
validationRules.url         // Valid HTTP/HTTPS URL
validationRules.phoneNumber // Valid phone number format
validationRules.username    // 3-20 chars, alphanumeric + _ -
```

**With Input Component:**

```tsx
import { Input } from '@/components/ui'

<Input
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={emailError}  // Red border + error message
  isRequired
/>
```

---

### 6. Network Status Detection

**Files:**
- `src/hooks/useNetworkStatus.ts` - Hook for detecting online/offline
- `src/components/NetworkStatus.tsx` - Banner component

**Features:**
- Detects when user goes offline
- Shows banner at top of page
- Auto-hides when back online
- Green "back online" confirmation

**Usage:**

```typescript
import { useNetworkStatus } from '@/hooks/useNetworkStatus'

function MyComponent() {
  const { isOnline, wasOffline } = useNetworkStatus()

  if (!isOnline) {
    return <div>You're offline. Some features may not work.</div>
  }

  return <div>Content...</div>
}
```

The `NetworkStatus` banner is already added to the root layout.

---

### 7. Error Reporting UI

**File:** `src/components/ErrorReportDialog.tsx`

Modal that allows users to submit bug reports.

**Features:**
- Form with description and steps to reproduce
- Auto-populates error details
- Optional email for follow-up
- Submits to API endpoint

**Usage:**

```tsx
import { ErrorReportDialog } from '@/components/ErrorReportDialog'

<ErrorReportDialog
  error={error}
  onClose={() => setShowDialog(false)}
/>
```

**API Endpoint:**

Submit error reports to: `POST /api/errors/report`

```json
{
  "description": "What happened",
  "steps": "Step 1...",
  "email": "user@example.com",
  "errorDetails": {
    "message": "Error message",
    "stack": "Stack trace",
    "digest": "error-digest",
    "userAgent": "...",
    "url": "...",
    "timestamp": "2026-02-28T..."
  }
}
```

---

## Testing

### Test Page

**URL:** `/test-errors`

Provides buttons to test all error handling features:

- Toast notifications (all types)
- Error boundary (throw error)
- Error logging (with breadcrumbs)
- API errors (401, 404, 500)
- Form validation (email)
- Network detection (go offline in DevTools)

### Manual Testing

1. **Global Error Boundary:**
   - Visit `/test-errors`
   - Click "Throw Error"
   - Verify error page appears
   - Click "Try Again" → Should reload page
   - Click "Go to Dashboard" → Redirects

2. **Toast Notifications:**
   - Visit `/test-errors`
   - Click "Show All Toasts"
   - Verify 4 toasts appear in top-right

3. **Error Logging:**
   - Visit `/test-errors`
   - Click "Log Test Error"
   - Open DevTools → Console
   - Verify error logged with context and breadcrumbs

4. **API Errors:**
   - Visit `/test-errors`
   - Click "401 Unauthorized" → Should show toast and redirect
   - Click "404 Not Found" → Should show toast
   - Click "500 Server Error" → Should show toast

5. **Form Validation:**
   - Visit `/test-errors`
   - Leave email empty → Click "Validate Email"
   - Enter invalid email → Click "Validate Email"
   - Enter valid email → Click "Validate Email"

6. **Network Detection:**
   - Open DevTools → Network tab
   - Switch to "Offline"
   - Verify yellow banner appears at top
   - Switch to "Online"
   - Verify green "back online" banner appears briefly

---

## Best Practices

### Do's ✅

1. **Always log errors with context:**
   ```typescript
   logError(error, {
     context: 'payment_processing',
     userId: user.id,
     metadata: { orderId }
   })
   ```

2. **Show user-friendly messages:**
   ```typescript
   toast.error('Failed to save lesson', 'Please try again later')
   ```

3. **Add breadcrumbs for debugging:**
   ```typescript
   addBreadcrumb('user_action', 'Clicked checkout button')
   ```

4. **Validate forms inline:**
   ```tsx
   <Input error={emailError} />
   ```

5. **Use retry logic for transient errors:**
   ```typescript
   await fetchWithRetry('/api/data')
   ```

### Don'ts ❌

1. **Don't expose sensitive data in error messages:**
   ```typescript
   // Bad
   toast.error('Error', error.stack) // Exposes stack trace

   // Good
   toast.error('An error occurred', 'Please try again')
   ```

2. **Don't spam error logs:**
   ```typescript
   // Bad - Logs every failed validation
   validationErrors.forEach(e => logError(e))

   // Good - Log once with context
   if (hasErrors) {
     logError('Form validation failed', { errors })
   }
   ```

3. **Don't block UI on errors:**
   ```typescript
   // Bad
   await handleError() // Blocks UI

   // Good
   handleError() // Fire and forget
   ```

4. **Don't ignore network errors:**
   ```typescript
   // Bad
   fetch('/api').catch(() => {}) // Silent failure

   // Good
   fetchWithErrorHandling('/api') // Shows toast
   ```

---

## Integration with External Services

### Sentry Integration

To integrate with Sentry:

1. Install Sentry SDK:
   ```bash
   npm install @sentry/nextjs
   ```

2. Update `lib/error/logger.ts`:
   ```typescript
   import * as Sentry from '@sentry/nextjs'

   private async sendToErrorTrackingService(errorLog: ErrorLog) {
     if (process.env.NODE_ENV === 'production') {
       Sentry.captureException(errorLog.error, {
         contexts: { custom: errorLog.context },
         extra: { breadcrumbs: errorLog.breadcrumbs }
       })
     }
   }
   ```

3. Configure Sentry in `sentry.client.config.ts`

---

## API Endpoints

### POST /api/errors/log

Log errors from client.

**Request:**
```json
{
  "message": "Error message",
  "stack": "Stack trace",
  "context": {
    "context": "payment_flow",
    "userId": "123",
    "route": "/checkout"
  },
  "breadcrumbs": [...]
}
```

**Response:**
```json
{ "success": true }
```

### POST /api/errors/report

Submit user error report.

**Request:**
```json
{
  "description": "Checkout button not working",
  "steps": "1. Add item\n2. Click checkout",
  "email": "user@example.com",
  "errorDetails": { ... }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Error report submitted"
}
```

---

## Files Created

```
src/
├── app/
│   ├── error.tsx                          # Global error boundary
│   ├── test-errors/
│   │   └── page.tsx                       # Error testing page
│   └── api/
│       └── errors/
│           ├── log/route.ts               # Error logging API
│           └── report/route.ts            # Error reporting API
├── lib/
│   ├── error/
│   │   └── logger.ts                      # Error logging service
│   ├── toast/
│   │   └── toastManager.ts                # Toast notification manager
│   ├── api/
│   │   └── errorHandler.ts                # API error handling
│   └── forms/
│       └── validation.ts                  # Form validation utilities
├── components/
│   ├── ToastProvider.tsx                  # Toast provider component
│   ├── NetworkStatus.tsx                  # Network status banner
│   └── ErrorReportDialog.tsx              # Error reporting modal
└── hooks/
    └── useNetworkStatus.ts                # Network detection hook
```

---

## Summary

VibeEngineer's error handling system provides:

✅ **Global error boundary** - Catches all uncaught errors  
✅ **Error logging** - Logs errors with context and breadcrumbs  
✅ **Toast notifications** - User-friendly feedback  
✅ **API error handling** - Automatic retry and error messages  
✅ **Form validation** - Inline validation with helpful messages  
✅ **Network detection** - Offline/online status banner  
✅ **Error reporting** - Users can submit bug reports  
✅ **Development mode** - Detailed stack traces  
✅ **Production mode** - Generic, user-friendly messages  

For questions or issues, contact the development team.

---

**End of Error Handling Documentation**
