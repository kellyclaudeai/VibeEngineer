'use client';

import React, { useState } from 'react';
import { CodeEditor } from './CodeEditor';
import { Console } from './Console';

type SupportedLanguage = 'javascript' | 'typescript' | 'python' | 'swift';

interface CodeEditorWrapperProps {
  lessonId: string;
  language: SupportedLanguage;
  initialCode?: string;
}

export function CodeEditorWrapper({
  lessonId,
  language,
  initialCode = ''
}: CodeEditorWrapperProps) {
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [consoleError, setConsoleError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | undefined>(undefined);
  
  const handleCodeRun = (output: string, error: string | null, time: number) => {
    setConsoleOutput(output);
    setConsoleError(error);
    setExecutionTime(time);
    setIsRunning(false);
  };
  
  const handleCodeChange = () => {
    // Could track code changes here for analytics
    // For now, just a placeholder
  };
  
  const handleClearConsole = () => {
    setConsoleOutput('');
    setConsoleError(null);
    setExecutionTime(undefined);
  };
  
  return (
    <div className="space-y-4">
      <CodeEditor
        lessonId={lessonId}
        language={language}
        initialCode={initialCode}
        onCodeChange={handleCodeChange}
        onCodeRun={handleCodeRun}
      />
      
      <Console
        output={consoleOutput}
        error={consoleError}
        isRunning={isRunning}
        executionTime={executionTime}
        onClear={handleClearConsole}
      />
    </div>
  );
}
