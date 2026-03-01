import { HTMLAttributes, forwardRef, ReactNode } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center font-semibold uppercase tracking-wide'
    
    const variantStyles = {
      primary: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      secondary: 'bg-blue-400/20 text-blue-300 border border-blue-400/30',
      success: 'bg-success-500/20 text-green-300 border border-success-500/30',
      warning: 'bg-warning-500/20 text-yellow-300 border border-warning-500/30',
      error: 'bg-error-500/20 text-red-300 border border-error-500/30',
      info: 'bg-info-500/20 text-cyan-300 border border-info-500/30',
    }
    
    const sizeStyles = {
      sm: 'px-2 py-0.5 text-[10px] rounded-[4px]',
      md: 'px-2.5 py-1 text-xs rounded-[4px]',
      lg: 'px-3 py-1.5 text-sm rounded-md',
    }
    
    return (
      <span
        ref={ref}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'
