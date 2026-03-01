import { InputHTMLAttributes, forwardRef, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  icon?: ReactNode
  isRequired?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      icon,
      isRequired = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
    const errorId = error ? `${inputId}-error` : undefined
    const helperId = helperText ? `${inputId}-helper` : undefined

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold mb-2 text-text-secondary"
          >
            {label}
            {isRequired && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
              {icon}
            </div>
          )}
          
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full bg-white/5 border rounded-lg px-3 py-2.5 text-sm
              text-text-secondary placeholder-text-muted
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500
              disabled:opacity-50 disabled:cursor-not-allowed
              ${error ? 'border-error-500 bg-error-500/5' : 'border-white/10'}
              ${icon ? 'pl-10' : ''}
              ${className}
            `}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : helperId}
            aria-required={isRequired}
            {...props}
          />
        </div>
        
        {error && (
          <p id={errorId} className="mt-1.5 text-sm text-error-500 flex items-center gap-1" role="alert">
            <span>⚠️</span>
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-xs text-text-muted">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
