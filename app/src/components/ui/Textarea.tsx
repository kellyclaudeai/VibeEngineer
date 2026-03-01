import { TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  isRequired?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      isRequired = false,
      className = '',
      id,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`
    const errorId = error ? `${textareaId}-error` : undefined
    const helperId = helperText ? `${textareaId}-helper` : undefined

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold mb-2 text-text-secondary"
          >
            {label}
            {isRequired && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={`
            w-full bg-white/5 border rounded-lg px-3 py-2.5 text-sm
            text-text-secondary placeholder-text-muted
            transition-all duration-200 resize-vertical
            focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-error-500 bg-error-500/5' : 'border-white/10'}
            ${className}
          `}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : helperId}
          aria-required={isRequired}
          {...props}
        />
        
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

Textarea.displayName = 'Textarea'
