/**
 * Toast Notification Manager
 * 
 * Provides a programmatic API for showing toast notifications.
 * Works with the Toast component from the design system.
 */

import { ToastType } from '@/components/ui/Toast'

export interface ToastOptions {
  message: string
  description?: string
  duration?: number
  type: ToastType
}

type ToastCallback = (options: ToastOptions) => void

// Global toast callback - set by ToastProvider
let toastCallback: ToastCallback | null = null

export const setToastCallback = (callback: ToastCallback) => {
  toastCallback = callback
}

/**
 * Show a toast notification
 */
const showToast = (type: ToastType, message: string, description?: string, duration?: number) => {
  if (toastCallback) {
    toastCallback({
      type,
      message,
      description,
      duration,
    })
  } else {
    // Fallback to console if toast system not initialized
    console.warn(`[Toast ${type}]:`, message, description)
  }
}

/**
 * Toast API - Use these functions throughout the app
 */
export const toast = {
  success: (message: string, description?: string, duration?: number) => {
    showToast('success', message, description, duration)
  },

  error: (message: string, description?: string, duration?: number) => {
    showToast('error', message, description, duration)
  },

  warning: (message: string, description?: string, duration?: number) => {
    showToast('warning', message, description, duration)
  },

  info: (message: string, description?: string, duration?: number) => {
    showToast('info', message, description, duration)
  },
}

export default toast
