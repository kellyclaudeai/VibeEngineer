/**
 * Form Validation Utilities
 * 
 * Provides validation functions and helpers for form handling with
 * user-friendly error messages.
 */

export interface ValidationRule {
  required?: boolean | string
  minLength?: { value: number; message: string }
  maxLength?: { value: number; message: string }
  pattern?: { value: RegExp; message: string }
  validate?: (value: any) => boolean | string
}

export interface ValidationError {
  field: string
  message: string
}

/**
 * Validate a single field
 */
export function validateField(
  value: any,
  rules: ValidationRule
): string | null {
  // Required validation
  if (rules.required) {
    const isEmpty =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0)

    if (isEmpty) {
      return typeof rules.required === 'string'
        ? rules.required
        : 'This field is required'
    }
  }

  // Skip other validations if value is empty and not required
  if (!value && !rules.required) {
    return null
  }

  // MinLength validation
  if (rules.minLength) {
    const length = typeof value === 'string' ? value.length : 0
    if (length < rules.minLength.value) {
      return rules.minLength.message
    }
  }

  // MaxLength validation
  if (rules.maxLength) {
    const length = typeof value === 'string' ? value.length : 0
    if (length > rules.maxLength.value) {
      return rules.maxLength.message
    }
  }

  // Pattern validation
  if (rules.pattern) {
    if (typeof value === 'string' && !rules.pattern.value.test(value)) {
      return rules.pattern.message
    }
  }

  // Custom validation
  if (rules.validate) {
    const result = rules.validate(value)
    if (typeof result === 'string') {
      return result
    }
    if (result === false) {
      return 'Invalid value'
    }
  }

  return null
}

/**
 * Validate multiple fields
 */
export function validateFields(
  values: Record<string, any>,
  rules: Record<string, ValidationRule>
): Record<string, string> {
  const errors: Record<string, string> = {}

  Object.keys(rules).forEach((field) => {
    const error = validateField(values[field], rules[field])
    if (error) {
      errors[field] = error
    }
  })

  return errors
}

/**
 * Common validation rules
 */
export const validationRules = {
  email: {
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  },

  password: {
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters',
    },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      message: 'Password must contain uppercase, lowercase, and number',
    },
  },

  url: {
    pattern: {
      value: /^https?:\/\/.+/i,
      message: 'Please enter a valid URL',
    },
  },

  phoneNumber: {
    pattern: {
      value: /^\+?[\d\s-()]+$/,
      message: 'Please enter a valid phone number',
    },
  },

  username: {
    minLength: {
      value: 3,
      message: 'Username must be at least 3 characters',
    },
    maxLength: {
      value: 20,
      message: 'Username must be at most 20 characters',
    },
    pattern: {
      value: /^[a-zA-Z0-9_-]+$/,
      message: 'Username can only contain letters, numbers, underscores, and hyphens',
    },
  },
}

/**
 * Form validation hook helper
 */
export function createFormValidator<T extends Record<string, any>>(
  rules: Record<keyof T, ValidationRule>
) {
  return {
    validate: (values: T) => validateFields(values, rules as any),
    validateField: (field: keyof T, value: any) =>
      validateField(value, rules[field]),
  }
}

/**
 * Check if there are any validation errors
 */
export function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0
}

/**
 * Get first error message from errors object
 */
export function getFirstError(errors: Record<string, string>): string | null {
  const keys = Object.keys(errors)
  return keys.length > 0 ? errors[keys[0]] : null
}
