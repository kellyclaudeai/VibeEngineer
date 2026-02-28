# Story: Code Editor Component (Monaco Editor Integration)

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-02 (Database Schema)

---

## User Story

As a **student**,  
I want **to write and execute code directly in the browser**,  
So that **I can practice coding without leaving the lesson**.

---

## Acceptance Criteria

**Functional:**
- [ ] Monaco Editor integrated (VS Code's editor engine)
- [ ] Syntax highlighting for JavaScript, TypeScript, Swift
- [ ] Line numbers, auto-indent, auto-complete (IntelliSense)
- [ ] "Run Code" button executes code via Web Containers (JS/TS)
- [ ] Console output displayed below editor (stdout, stderr)
- [ ] "Reset Code" button restores starter code
- [ ] Code auto-saves to database every 10 seconds
- [ ] Error messages displayed in console (red text)

**Non-functional:**
- [ ] Performance: Editor loads in <2 seconds, executes code in <500ms (JS/TS)
- [ ] Accessibility: Keyboard navigable, screen reader announces errors
- [ ] Responsive: Editor min-height 400px on desktop, 300px on mobile

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Unit tests: Code execution API integration
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Write code, run, verify output
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Install Monaco Editor:**
   ```bash
   npm install @monaco-editor/react
   ```

2. **Code editor component:**
   - File: `components/lesson/code-editor.tsx`
   ```tsx
   'use client'
   
   import { useState, useEffect } from 'react'
   import Editor from '@monaco-editor/react'
   import { useLessonStore } from '@/stores/lesson-store'
   
   interface CodeEditorProps {
     initialCode: string
     language: 'javascript' | 'typescript' | 'swift'
     lessonId: string
   }
   
   export function CodeEditor({ initialCode, language, lessonId }: CodeEditorProps) {
     const [code, setCode] = useState(initialCode)
     const [output, setOutput] = useState('')
     const [isRunning, setIsRunning] = useState(false)
     
     // Auto-save code every 10 seconds
     useEffect(() => {
       const interval = setInterval(() => {
         fetch(`/api/progress/${lessonId}/save-code`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ code, language })
         })
       }, 10000)
       
       return () => clearInterval(interval)
     }, [code, lessonId, language])
     
     async function runCode() {
       setIsRunning(true)
       setOutput('Running...')
       
       try {
         const response = await fetch('/api/execute/web', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ code, language, lessonId })
         })
         
         const result = await response.json()
         
         if (result.data.error) {
           setOutput(`Error:\n${result.data.error}`)
         } else {
           setOutput(result.data.output || '(no output)')
         }
       } catch (error) {
         setOutput(`Execution failed: ${error.message}`)
       } finally {
         setIsRunning(false)
       }
     }
     
     function resetCode() {
       setCode(initialCode)
       setOutput('')
     }
     
     return (
       <div className="code-editor-wrapper">
         <div className="editor-header bg-bg-secondary border-b border-white/10 px-4 py-3 flex items-center justify-between">
           <span className="text-sm text-text-tertiary">
             {language === 'javascript' ? 'JavaScript' : language === 'typescript' ? 'TypeScript' : 'Swift'}
           </span>
           <div className="flex gap-2">
             <button
               onClick={resetCode}
               className="px-3 py-1 bg-bg-tertiary text-sm rounded hover:bg-white/10"
             >
               Reset
             </button>
             <button
               onClick={runCode}
               disabled={isRunning}
               className="px-4 py-1 bg-purple-500 text-sm rounded font-semibold hover:bg-purple-600 disabled:opacity-50"
             >
               {isRunning ? 'Running...' : 'Run Code'}
             </button>
           </div>
         </div>
         
         <Editor
           height="400px"
           language={language}
           value={code}
           onChange={(value) => setCode(value || '')}
           theme="vs-dark"
           options={{
             minimap: { enabled: false },
             fontSize: 14,
             fontFamily: 'JetBrains Mono, monospace',
             lineNumbers: 'on',
             automaticLayout: true,
             tabSize: 2,
             scrollBeyondLastLine: false
           }}
         />
         
         <div className="console-output bg-black border-t border-white/10 p-4 h-32 overflow-y-auto">
           <pre className={`text-sm font-mono ${output.startsWith('Error') ? 'text-red-400' : 'text-green-400'}`}>
             {output || '// Console output will appear here'}
           </pre>
         </div>
       </div>
     )
   }
   ```

3. **Code execution API (Web Containers):**
   - File: `app/api/execute/web/route.ts`
   ```typescript
   import { getWebContainer } from '@/lib/web-containers'
   
   export async function POST(request: NextRequest) {
     const user = await getUser(request)
     const { code, language, lessonId } = await request.json()
     
     try {
       const container = await getWebContainer()
       
       // Write code to virtual filesystem
       const filename = language === 'typescript' ? 'index.ts' : 'index.js'
       await container.fs.writeFile(`/${filename}`, code)
       
       // Execute
       const process = await container.spawn('node', [`/${filename}`])
       
       let output = ''
       let error = ''
       
       process.output.pipeTo(new WritableStream({
         write(chunk) { output += chunk }
       }))
       
       const exitCode = await process.exit
       
       if (exitCode !== 0) {
         error = `Process exited with code ${exitCode}`
       }
       
       return NextResponse.json({
         success: true,
         data: { output, error: error || null }
       })
     } catch (err) {
       return NextResponse.json({
         success: false,
         error: { message: err.message }
       }, { status: 500 })
     }
   }
   ```

4. **Web Containers setup:**
   - File: `lib/web-containers.ts`
   ```typescript
   import { WebContainer } from '@webcontainer/api'
   
   let webContainerInstance: WebContainer | null = null
   
   export async function getWebContainer(): Promise<WebContainer> {
     if (!webContainerInstance) {
       webContainerInstance = await WebContainer.boot()
     }
     return webContainerInstance
   }
   ```

**Files to create/modify:**
- `components/lesson/code-editor.tsx`
- `app/api/execute/web/route.ts`
- `lib/web-containers.ts`

**Third-party integrations:**
- `@monaco-editor/react` (Monaco Editor wrapper for React)
- `@webcontainer/api` (in-browser Node.js runtime)

**Testing strategy:**
- **Unit tests:** Test code execution API with sample code
- **Integration tests:** Test WebContainer integration
- **Manual tests:**
  1. Write `console.log('Hello')` → Click "Run" → Verify output "Hello"
  2. Write syntax error → Verify error message displayed
  3. Write infinite loop → Verify timeout (5s)
  4. Click "Reset" → Verify code restored to starter code

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-lesson-page.png`  
**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
**Design specs:** UX Design Section 4.2 (Code Editor Component)

---

## Risks & Mitigation

**Risk 1:** Monaco Editor performance issues on large files  
**Mitigation:** Limit file size to 50KB, disable minimap, lazy load editor

**Risk 2:** Web Containers browser compatibility (Firefox not fully supported)  
**Mitigation:** Show warning for unsupported browsers, fallback to cloud VM

**Risk 3:** Code execution timeout (infinite loops)  
**Mitigation:** Set 5-second timeout, kill process if exceeded

---

## Notes

- **Estimated time:** 8 hours
  - 2 hours: Monaco Editor integration
  - 3 hours: Web Containers setup + code execution
  - 2 hours: Console output, error handling
  - 1 hour: Testing

- **Browser support:** Chrome 87+, Safari 15.4+, Edge 87+
- **Next action:** Proceed to S2-03 (Progress Sidebar Component)
