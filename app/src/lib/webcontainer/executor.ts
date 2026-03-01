/**
 * Web Container Executor
 * Handles in-browser code execution using Web Containers API
 */

import { WebContainer } from '@webcontainer/api';

let webcontainerInstance: WebContainer | undefined;

/**
 * Boot and return the WebContainer instance (singleton)
 */
export async function getWebContainer(): Promise<WebContainer> {
  if (!webcontainerInstance) {
    try {
      webcontainerInstance = await WebContainer.boot();
    } catch (error) {
      console.error('Failed to boot WebContainer:', error);
      throw new Error('WebContainer not supported in this browser. Please use Chrome or Edge.');
    }
  }
  return webcontainerInstance;
}

/**
 * Execute JavaScript or TypeScript code in WebContainer
 */
export async function executeCode(
  code: string,
  language: 'javascript' | 'typescript'
): Promise<{ output: string; error: string | null; executionTime: number }> {
  const startTime = Date.now();
  
  try {
    const container = await getWebContainer();
    
    // Determine file extension
    const fileExt = language === 'typescript' ? 'ts' : 'js';
    const fileName = `/index.${fileExt}`;
    
    // Write code to virtual filesystem
    await container.fs.writeFile(fileName, code);
    
    // For TypeScript, we need to compile it first
    if (language === 'typescript') {
      // Create a simple tsconfig
      await container.fs.writeFile('/tsconfig.json', JSON.stringify({
        compilerOptions: {
          target: 'ES2020',
          module: 'commonjs',
          skipLibCheck: true
        }
      }));
    }
    
    // Execute code with Node.js
    const process = await container.spawn('node', [fileName]);
    
    let output = '';
    let error = '';
    
    // Set up timeout
    const timeout = setTimeout(() => {
      error = 'Execution timeout (5 seconds)';
    }, 5000);
    
    try {
      // Capture stdout
      process.output.pipeTo(
        new WritableStream({
          write(data) {
            output += data;
          },
        })
      );
      
      // Wait for process to exit (with timeout)
      const exitCode = await Promise.race([
        process.exit,
        new Promise<number>((_, reject) => 
          setTimeout(() => reject(new Error('Execution timeout')), 5000)
        )
      ]);
      
      clearTimeout(timeout);
      
      const executionTime = Date.now() - startTime;
      
      if (exitCode !== 0 && !error) {
        error = `Process exited with code ${exitCode}`;
      }
      
      return {
        output: output || '',
        error: error || null,
        executionTime
      };
    } catch (err) {
      clearTimeout(timeout);
      throw err;
    }
    
  } catch (err) {
    const executionTime = Date.now() - startTime;
    const errorMessage = err instanceof Error ? err.message : 'Unknown execution error';
    
    return {
      output: '',
      error: errorMessage,
      executionTime
    };
  }
}

/**
 * Execute code for Python (placeholder - not supported in WebContainer MVP)
 */
export async function executePythonCode(code: string): Promise<{ output: string; error: string | null; executionTime: number }> {
  return {
    output: '',
    error: 'Python execution coming soon! For now, please use the JavaScript/TypeScript editor.',
    executionTime: 0
  };
}

/**
 * Execute code for Swift (placeholder - not supported in WebContainer MVP)
 */
export async function executeSwiftCode(code: string): Promise<{ output: string; error: string | null; executionTime: number }> {
  return {
    output: '',
    error: 'Swift execution coming soon! For now, please use the JavaScript/TypeScript editor.',
    executionTime: 0
  };
}

/**
 * Check if WebContainer is supported in the current browser
 */
export function isWebContainerSupported(): boolean {
  if (typeof window === 'undefined') return false;
  
  // WebContainer requires Chrome 102+, Edge 102+, or similar Chromium-based browsers
  // Check for required APIs
  return !!(
    'serviceWorker' in navigator &&
    'SharedArrayBuffer' in window &&
    crossOriginIsolated
  );
}
