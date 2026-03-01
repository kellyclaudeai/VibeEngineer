'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  children: ReactNode
  showCloseButton?: boolean
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  children,
  showCloseButton = true,
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null)
  
  // Focus trap
  useFocusTrap(modalRef, isOpen)
  
  // Click outside to close
  useClickOutside(modalRef, onClose, isOpen)
  
  // Escape to close
  useKeyboardShortcut('Escape', onClose, isOpen)
  
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const sizeStyles = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      aria-describedby={description ? 'modal-description' : undefined}
    >
      <div
        ref={modalRef}
        className={`
          relative w-full bg-gradient-to-br from-bg-secondary to-bg-tertiary
          border border-white/10 rounded-3xl shadow-[var(--shadow-high)]
          animate-slide-up max-h-[90vh] overflow-hidden flex flex-col
          ${sizeStyles[size]}
        `}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between px-8 pt-8 pb-4">
            <div>
              {title && (
                <h2 id="modal-title" className="text-2xl font-bold text-text-primary">
                  {title}
                </h2>
              )}
              {description && (
                <p id="modal-description" className="mt-2 text-sm text-text-tertiary">
                  {description}
                </p>
              )}
            </div>
            
            {showCloseButton && (
              <button
                onClick={onClose}
                className="
                  ml-4 p-2 rounded-lg bg-white/5 hover:bg-white/10
                  transition-colors focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-purple-500 focus-visible:outline-offset-2
                "
                aria-label="Close modal"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-text-secondary"
                >
                  <path
                    d="M15 5L5 15M5 5L15 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="px-8 pb-8 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}
