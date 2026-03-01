# Error Handling Quick Start

Quick reference for using VibeEngineer's error handling system.

---

## 🚨 Show Toast Notifications

```typescript
import { toast } from '@/lib/toast/toastManager'

toast.success('Saved!', 'Your changes have been saved')
toast.error('Failed to save', 'Please try again')
toast.warning('Warning', 'This action cannot be undone')
toast.info('Tip', 'Press Cmd+S to save')
```

---

## 📝 Log Errors

```typescript
import { logError, addBreadcrumb } from '@/lib/error/logger'

// Log error with context
logError(error, {
  context: 'lesson_save',
  severity: 'error',
  userId: user?.id
})

// Add breadcrumb for debugging
addBreadcrumb('user_action', 'Clicked save button', { lessonId: '123' })
```

---

## 🌐 Handle API Errors

```typescript
import { fetchWithErrorHandling } from '@/lib/api/errorHandler'

// Automatic error handling (toast + logging)
const data = await fetchWithErrorHandling<User>(
  '/api/user',
  { method: 'GET' },
  'user_fetch'
)
```

---

## ✅ Validate Forms

```typescript
import { validateField, validationRules } from '@/lib/forms/validation'

const error = validateField(email, {
  required: 'Email is required',
  ...validationRules.email
})

<Input error={error} />
```

---

## 📡 Check Network Status

```typescript
import { useNetworkStatus } from '@/hooks/useNetworkStatus'

const { isOnline } = useNetworkStatus()
```

---

## 🧪 Test Errors

Visit `/test-errors` to test all error handling features.

---

## 📚 Full Documentation

See `docs/ERROR_HANDLING.md` for complete documentation.
