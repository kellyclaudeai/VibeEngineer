import { RefObject, useEffect } from 'react'

/**
 * useClickOutside - Trigger callback when user clicks outside an element
 * 
 * @param ref - Ref to the element
 * @param callback - Function to call when clicking outside
 * @param isActive - Whether the listener is active
 * 
 * @example
 * const dropdownRef = useRef<HTMLDivElement>(null)
 * useClickOutside(dropdownRef, () => setIsOpen(false), isOpen)
 */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  callback: () => void,
  isActive: boolean = true
) {
  useEffect(() => {
    if (!isActive) return

    const handleClick = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback()
      }
    }

    // Delay adding listener to prevent immediate triggering
    setTimeout(() => {
      document.addEventListener('mousedown', handleClick)
      document.addEventListener('touchstart', handleClick)
    }, 0)

    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('touchstart', handleClick)
    }
  }, [ref, callback, isActive])
}
