import { InputHTMLAttributes, forwardRef } from 'react'

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, className = '', id, ...props }, ref) => {
    const switchId = id || `switch-${Math.random().toString(36).substr(2, 9)}`

    return (
      <div className="flex items-center gap-3">
        <div className="relative inline-block">
          <input
            ref={ref}
            type="checkbox"
            id={switchId}
            className="sr-only peer"
            {...props}
          />
          
          <label
            htmlFor={switchId}
            className={`
              block w-11 h-6 bg-white/10 rounded-full cursor-pointer
              transition-colors duration-200
              peer-checked:bg-purple-500
              peer-focus:ring-2 peer-focus:ring-purple-500/30 peer-focus:ring-offset-2 peer-focus:ring-offset-bg-primary
              peer-disabled:opacity-50 peer-disabled:cursor-not-allowed
              ${className}
            `}
          >
            <span className="sr-only">{label || 'Toggle switch'}</span>
          </label>
          
          {/* Toggle Circle */}
          <div
            className="
              absolute left-1 top-1 w-4 h-4 bg-white rounded-full
              transition-transform duration-200 pointer-events-none
              peer-checked:translate-x-5
            "
            aria-hidden="true"
          />
        </div>
        
        {label && (
          <label
            htmlFor={switchId}
            className="text-sm text-text-secondary cursor-pointer select-none"
          >
            {label}
          </label>
        )}
      </div>
    )
  }
)

Switch.displayName = 'Switch'
