import { useEffect } from 'react'

/**
 * useKeyboardShortcut - Listen for keyboard shortcut and trigger callback
 * 
 * @param key - Key or key combination (e.g., 'Escape', 'Enter', 'Ctrl+S')
 * @param callback - Function to call when key is pressed
 * @param isActive - Whether the listener is active
 * 
 * @example
 * useKeyboardShortcut('Escape', () => closeModal(), isModalOpen)
 * useKeyboardShortcut('Ctrl+S', () => saveDocument(), true)
 */
export function useKeyboardShortcut(
  key: string,
  callback: () => void,
  isActive: boolean = true
) {
  useEffect(() => {
    if (!isActive) return

    const handleKeyDown = (event: KeyboardEvent) => {
      // Simple key (e.g., 'Escape', 'Enter')
      if (key === event.key) {
        event.preventDefault()
        callback()
        return
      }

      // Key combination (e.g., 'Ctrl+S', 'Cmd+K')
      const parts = key.split('+').map(k => k.trim())
      if (parts.length === 2) {
        const [modifier, mainKey] = parts
        const isModifierPressed =
          (modifier === 'Ctrl' && event.ctrlKey) ||
          (modifier === 'Cmd' && event.metaKey) ||
          (modifier === 'Alt' && event.altKey) ||
          (modifier === 'Shift' && event.shiftKey)

        if (isModifierPressed && event.key === mainKey) {
          event.preventDefault()
          callback()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [key, callback, isActive])
}
