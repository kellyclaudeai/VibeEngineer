/**
 * Code Persistence Utilities
 * Handle saving and loading code from localStorage
 */

const CODE_STORAGE_PREFIX = 'vibe-engineer:lesson:';

interface SavedCode {
  code: string;
  language: string;
  timestamp: number;
}

/**
 * Save code to localStorage
 */
export function saveCode(lessonId: string, code: string, language: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const key = `${CODE_STORAGE_PREFIX}${lessonId}:code`;
    const data: SavedCode = {
      code,
      language,
      timestamp: Date.now()
    };
    
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save code to localStorage:', error);
  }
}

/**
 * Load code from localStorage
 */
export function loadCode(lessonId: string): SavedCode | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const key = `${CODE_STORAGE_PREFIX}${lessonId}:code`;
    const data = localStorage.getItem(key);
    
    if (!data) return null;
    
    const parsed = JSON.parse(data) as SavedCode;
    
    // Return saved code if it's less than 7 days old
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    if (parsed.timestamp > sevenDaysAgo) {
      return parsed;
    }
    
    // Clean up old code
    localStorage.removeItem(key);
    return null;
    
  } catch (error) {
    console.error('Failed to load code from localStorage:', error);
    return null;
  }
}

/**
 * Clear saved code for a lesson
 */
export function clearCode(lessonId: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const key = `${CODE_STORAGE_PREFIX}${lessonId}:code`;
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to clear code from localStorage:', error);
  }
}

/**
 * Debounce function for auto-save
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
  };
}
