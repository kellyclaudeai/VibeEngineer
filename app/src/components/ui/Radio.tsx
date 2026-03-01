import { InputHTMLAttributes, forwardRef } from 'react'

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className = '', id, ...props }, ref) => {
    const radioId = id || `radio-${Math.random().toString(36).substr(2, 9)}`

    return (
      <div className="flex items-center gap-2">
        <div className="relative inline-flex items-center">
          <input
            ref={ref}
            type="radio"
            id={radioId}
            className={`
              appearance-none w-5 h-5 border-2 rounded-full
              bg-white/5 border-white/20
              cursor-pointer transition-all
              checked:border-purple-500
              focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:ring-offset-2 focus:ring-offset-bg-primary
              disabled:opacity-50 disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          />
          
          {/* Inner Circle */}
          <div className="absolute left-1 top-1 w-3 h-3 bg-purple-500 rounded-full opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
        </div>
        
        {label && (
          <label
            htmlFor={radioId}
            className="text-sm text-text-secondary cursor-pointer select-none"
          >
            {label}
          </label>
        )}
      </div>
    )
  }
)

Radio.displayName = 'Radio'
