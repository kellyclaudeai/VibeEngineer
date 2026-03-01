'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import { executeCode, executePythonCode, executeSwiftCode, isWebContainerSupported } from '@/lib/webcontainer/executor';
import { saveCode, loadCode, debounce } from '@/lib/code/persistence';

type SupportedLanguage = 'javascript' | 'typescript' | 'python' | 'swift';

interface CodeEditorProps {
  lessonId: string;
  language: SupportedLanguage;
  initialCode?: string;
  onCodeChange?: (code: string) => void;
  onCodeRun?: (output: string, error: string | null, executionTime: number) => void;
}

export function CodeEditor({
  lessonId,
  language,
  initialCode = '',
  onCodeChange,
  onCodeRun
}: CodeEditorProps) {
  const [code, setCode] = useState<string>(initialCode);
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  
  // Load saved code on mount
  useEffect(() => {
    const saved = loadCode(lessonId);
    if (saved && saved.language === language) {
      setCode(saved.code);
    } else {
      setCode(initialCode);
    }
  }, [lessonId, language, initialCode]);
  
  // Debounced auto-save function
  const debouncedSave = useCallback(
    debounce((codeToSave: string) => {
      saveCode(lessonId, codeToSave, language);
      setIsSaving(false);
      setLastSaved(new Date());
    }, 2000),
    [lessonId, language]
  );
  
  // Handle code changes
  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    setIsSaving(true);
    debouncedSave(newCode);
    onCodeChange?.(newCode);
  };
  
  // Manual save (triggered by Cmd/Ctrl+S)
  const handleManualSave = () => {
    saveCode(lessonId, code, language);
    setLastSaved(new Date());
    setIsSaving(false);
    console.log('Code saved manually');
  };
  
  // Run code
  const handleRunCode = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    
    try {
      let result;
      
      if (language === 'javascript' || language === 'typescript') {
        // Check WebContainer support
        if (!isWebContainerSupported()) {
          throw new Error('WebContainer not supported. Please use Chrome or Edge browser.');
        }
        result = await executeCode(code, language);
      } else if (language === 'python') {
        result = await executePythonCode(code);
      } else if (language === 'swift') {
        result = await executeSwiftCode(code);
      } else {
        throw new Error(`Unsupported language: ${language}`);
      }
      
      onCodeRun?.(result.output, result.error, result.executionTime || 0);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      onCodeRun?.('', errorMessage, 0);
    } finally {
      setIsRunning(false);
    }
  };
  
  // Reset code to initial template
  const handleReset = () => {
    if (confirm('Reset code to starter template? This will discard your changes.')) {
      setCode(initialCode);
      saveCode(lessonId, initialCode, language);
      setLastSaved(new Date());
    }
  };
  
  // Setup Monaco editor
  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    
    // Add custom keyboard shortcuts
    
    // Cmd/Ctrl+S: Save code
    editor.addAction({
      id: 'save-code',
      label: 'Save Code',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      run: () => {
        handleManualSave();
      }
    });
    
    // Cmd/Ctrl+Enter: Run code
    editor.addAction({
      id: 'run-code',
      label: 'Run Code',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => {
        handleRunCode();
      }
    });
    
    // Focus editor
    editor.focus();
  };
  
  // Monaco editor options
  const editorOptions: editor.IStandaloneEditorConstructionOptions = {
    fontSize: 14,
    lineNumbers: 'on',
    minimap: { enabled: false }, // Hide minimap on smaller screens
    wordWrap: 'on',
    automaticLayout: true,
    scrollBeyondLastLine: false,
    tabSize: 2,
    insertSpaces: true,
    formatOnPaste: true,
    formatOnType: true,
    quickSuggestions: true,
    suggestOnTriggerCharacters: true,
    acceptSuggestionOnEnter: 'on',
    padding: { top: 16, bottom: 16 },
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    smoothScrolling: true,
    fontLigatures: true,
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', monospace"
  };
  
  // Map language to Monaco language identifier
  const getMonacoLanguage = (lang: SupportedLanguage): string => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'typescript': return 'typescript';
      case 'python': return 'python';
      case 'swift': return 'swift';
      default: return 'javascript';
    }
  };
  
  // Format last saved time
  const formatLastSaved = (date: Date): string => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 10) return 'just now';
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return date.toLocaleTimeString();
  };
  
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-800 border-b border-neutral-700">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-text-primary">Code Editor</span>
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
            language === 'javascript' ? 'bg-yellow-500/20 text-yellow-400' :
            language === 'typescript' ? 'bg-blue-500/20 text-blue-400' :
            language === 'python' ? 'bg-green-500/20 text-green-400' :
            'bg-orange-500/20 text-orange-400'
          }`}>
            {language === 'javascript' ? 'JavaScript' :
             language === 'typescript' ? 'TypeScript' :
             language === 'python' ? 'Python' :
             'Swift'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-tertiary">
          {isSaving && <span>Saving...</span>}
          {!isSaving && lastSaved && (
            <span>Saved {formatLastSaved(lastSaved)}</span>
          )}
          <span className="text-text-tertiary">•</span>
          <span className="hidden sm:inline">Cmd/Ctrl+Enter to run</span>
        </div>
      </div>
      
      {/* Monaco Editor */}
      <div style={{ height: '400px' }}>
        <Editor
          height="100%"
          language={getMonacoLanguage(language)}
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={editorOptions}
          loading={
            <div className="flex items-center justify-center h-full bg-neutral-900">
              <div className="text-text-tertiary">Loading editor...</div>
            </div>
          }
        />
      </div>
      
      {/* Editor Actions */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-800 border-t border-neutral-700">
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              isRunning
                ? 'bg-neutral-700 text-text-tertiary cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isRunning ? (
              <span className="flex items-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Running...
              </span>
            ) : (
              'Run Code'
            )}
          </button>
          
          <button
            onClick={handleReset}
            disabled={isRunning}
            className="px-4 py-2 rounded-lg font-medium text-sm bg-neutral-700 hover:bg-neutral-600 text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reset
          </button>
        </div>
        
        <div className="hidden sm:flex items-center gap-4 text-xs text-text-tertiary">
          <span>Cmd/Ctrl+S to save</span>
          <span>•</span>
          <span>Cmd/Ctrl+Enter to run</span>
        </div>
      </div>
      
      {/* Mobile warning for screens < 768px */}
      <div className="sm:hidden px-4 py-2 bg-yellow-500/10 border-t border-yellow-500/20 text-xs text-yellow-400">
        💡 Code editor works best on tablet or desktop (768px+ width)
      </div>
    </div>
  );
}
