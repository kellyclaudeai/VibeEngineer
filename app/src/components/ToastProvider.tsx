'use client'

import { useState, useCallback, useEffect } from 'react'
import { Toast, ToastContainer } from '@/components/ui/Toast'
import { setToastCallback, ToastOptions } from '@/lib/toast/toastManager'

interface ToastItem extends ToastOptions {
  id: string
}

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showToast = useCallback((options: ToastOptions) => {
    const id = Math.random().toString(36).substring(7)
    const newToast: ToastItem = {
      ...options,
      id,
    }
    setToasts((prev) => [...prev, newToast])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    // Register the callback with the toast manager
    setToastCallback(showToast)
  }, [showToast])

  return (
    <>
      {children}
      <ToastContainer position="top-right">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            type={toast.type}
            message={toast.message}
            description={toast.description}
            duration={toast.duration}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </ToastContainer>
    </>
  )
}
