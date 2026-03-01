'use client';

import React, { useRef, useEffect } from 'react';

interface ConsoleProps {
  output: string;
  error: string | null;
  isRunning: boolean;
  executionTime?: number;
  onClear: () => void;
}

export function Console({ output, error, isRunning, executionTime, onClear }: ConsoleProps) {
  const consoleRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when new output appears
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [output, error]);
  
  const handleCopy = async () => {
    try {
      const textToCopy = error || output || '';
      await navigator.clipboard.writeText(textToCopy);
      
      // Could add a toast notification here
      console.log('Output copied to clipboard');
    } catch (err) {
      console.error('Failed to copy output:', err);
    }
  };
  
  const hasOutput = output || error;
  
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-800 border-b border-neutral-700">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-text-primary">Console Output</h3>
          {isRunning && (
            <span className="flex items-center gap-2 text-xs text-purple-400">
              <span className="inline-block w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
              Running...
            </span>
          )}
          {executionTime !== undefined && !isRunning && (
            <span className="text-xs text-text-tertiary">
              Executed in {executionTime}ms
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasOutput && (
            <button
              onClick={handleCopy}
              className="px-3 py-1 text-xs text-text-secondary hover:text-text-primary transition-colors rounded hover:bg-neutral-700"
              title="Copy output"
            >
              Copy
            </button>
          )}
          <button
            onClick={onClear}
            className="px-3 py-1 text-xs text-text-secondary hover:text-text-primary transition-colors rounded hover:bg-neutral-700"
            title="Clear console"
          >
            Clear
          </button>
        </div>
      </div>
      
      {/* Console Body */}
      <div
        ref={consoleRef}
        className="p-4 font-mono text-sm h-48 overflow-y-auto"
        style={{ 
          backgroundColor: '#0F172A',
          color: '#F1F5F9'
        }}
      >
        {!hasOutput && !isRunning && (
          <p className="text-text-tertiary">
            Run code to see output...
          </p>
        )}
        
        {isRunning && (
          <p className="text-purple-400">
            &gt; Running code...
          </p>
        )}
        
        {error && (
          <div className="text-red-400 whitespace-pre-wrap">
            <span className="font-semibold">Error:</span>
            <br />
            {error}
          </div>
        )}
        
        {!error && output && (
          <div className="text-green-100 whitespace-pre-wrap">
            {output}
            {!isRunning && executionTime !== undefined && (
              <div className="mt-2 text-green-400">
                ✓ Executed in {executionTime}ms
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
