'use client'

import { ReactNode, useEffect, useState } from 'react'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastProps {
  type: ToastType
  message: string
  description?: string
  duration?: number
  onClose: () => void
  icon?: ReactNode
}

export const Toast = ({
  type,
  message,
  description,
  duration = 3000,
  onClose,
  icon,
}: ToastProps) => {
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsExiting(true)
        setTimeout(onClose, 200) // Wait for exit animation
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  const typeStyles = {
    success: {
      bg: 'bg-success-500/10 border-success-500/30',
      icon: '✓',
      iconBg: 'bg-success-500/20 text-success-500',
    },
    error: {
      bg: 'bg-error-500/10 border-error-500/30',
      icon: '✕',
      iconBg: 'bg-error-500/20 text-error-500',
    },
    warning: {
      bg: 'bg-warning-500/10 border-warning-500/30',
      icon: '⚠',
      iconBg: 'bg-warning-500/20 text-warning-500',
    },
    info: {
      bg: 'bg-info-500/10 border-info-500/30',
      icon: 'ℹ',
      iconBg: 'bg-info-500/20 text-info-500',
    },
  }

  const styles = typeStyles[type]

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`
        flex items-start gap-3 p-4 rounded-lg border backdrop-blur-sm
        shadow-lg min-w-[320px] max-w-md
        ${styles.bg}
        ${isExiting ? 'animate-slide-up opacity-0' : 'animate-slide-up'}
      `}
    >
      {/* Icon */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${styles.iconBg}`}>
        {icon || styles.icon}
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary">
          {message}
        </p>
        {description && (
          <p className="mt-1 text-sm text-text-tertiary">
            {description}
          </p>
        )}
      </div>
      
      {/* Close Button */}
      <button
        onClick={() => {
          setIsExiting(true)
          setTimeout(onClose, 200)
        }}
        className="flex-shrink-0 text-text-muted hover:text-text-secondary transition-colors"
        aria-label="Close notification"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 4L4 12M4 4L12 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}

/* Toast Container */
interface ToastContainerProps {
  children: ReactNode
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
}

export const ToastContainer = ({ children, position = 'top-right' }: ToastContainerProps) => {
  const positionStyles = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  }

  return (
    <div className={`fixed z-50 flex flex-col gap-3 ${positionStyles[position]}`}>
      {children}
    </div>
  )
}
