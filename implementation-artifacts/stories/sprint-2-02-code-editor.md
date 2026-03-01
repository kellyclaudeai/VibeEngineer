# Story 2-02: Code Editor Component

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (database schema, design system)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer learner**,  
I want to **write and execute code in an interactive editor**,  
So that **I can practice coding while watching lessons without switching to my local IDE**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Code editor renders** — Monaco editor loads with syntax highlighting
- [ ] **Syntax highlighting works** — JavaScript, TypeScript, Python, Swift (start with JS/TS for MVP)
- [ ] **Code execution works** — User clicks "Run Code", code executes in-browser (Web Containers for JS/TS)
- [ ] **Console output displays** — Execution results (logs, errors) appear below editor
- [ ] **Error handling** — Syntax errors highlighted in editor, runtime errors shown in console
- [ ] **Dark theme applied** — Monaco uses dark theme (matches VibeEngineer brand)
- [ ] **Line numbers visible** — Editor shows line numbers (1, 2, 3...)
- [ ] **Code persists** — User's code auto-saves to database (debounced, every 10 seconds)
- [ ] **Reset to starter code** — "Reset" button restores original exercise code

### Non-Functional Requirements

- [ ] **Performance:** Editor loads <2 seconds (lazy load Monaco to reduce bundle size)
- [ ] **Performance:** Code execution completes <3 seconds (for typical 20-line JS code)
- [ ] **Accessibility:** ARIA labels present (`aria-label="Code editor"`)
- [ ] **Accessibility:** Keyboard navigation works (tab to indent, Cmd+S to save)
- [ ] **Responsive:** Editor works on tablet (768px+ width, hide on mobile <768px)
- [ ] **Responsive:** Font size readable (14px minimum on mobile)

### Definition of Done

- [ ] Code written and tested locally (editor renders, code executes)
- [ ] React Query mutation implemented (`useUpdateCodeProgress()`)
- [ ] Design system colors used (console output, error messages)
- [ ] Error boundary wraps code editor component
- [ ] Loading state shows Skeleton UI while Monaco initializes
- [ ] Manual QA completed (test on Chrome, Safari, iPad)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Monaco Editor Integration (Recommended):**
```tsx
// app/components/CodeEditor.tsx
import { Editor } from '@monaco-editor/react';
import { useState } from 'react';

export function CodeEditor({ 
  lessonId, 
  exerciseId, 
  starterCode, 
  language = 'javascript' 
}) {
  const [code, setCode] = useState(starterCode);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  
  const updateCode = useUpdateCodeProgress();
  
  // Auto-save code every 10 seconds (debounced)
  const debouncedSave = useDebouncedCallback((value: string) => {
    updateCode.mutate({ lessonId, exerciseId, code: value });
  }, 10000);
  
  const handleRunCode = async () => {
    setIsRunning(true);
    try {
      // Execute code using Web Containers (in-browser Node.js)
      const result = await executeCode(code, language);
      setOutput(result.output);
    } catch (error) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };
  
  return (
    <div className="code-editor-container">
      <Editor
        height="400px"
        language={language}
        value={code}
        onChange={(value) => {
          setCode(value || '');
          debouncedSave(value || '');
        }}
        theme="vs-dark" // Dark theme
        options={{
          fontSize: 14,
          lineNumbers: 'on',
          minimap: { enabled: false }, // Hide minimap for cleaner UI
          wordWrap: 'on',
          automaticLayout: true,
        }}
      />
      
      <div className="editor-actions">
        <Button onClick={handleRunCode} disabled={isRunning}>
          {isRunning ? 'Running...' : 'Run Code'}
        </Button>
        <Button variant="secondary" onClick={() => setCode(starterCode)}>
          Reset
        </Button>
      </div>
      
      <div className="console-output">
        <h3>Console Output</h3>
        <pre>{output}</pre>
      </div>
    </div>
  );
}
```

---

### Monaco Editor Configuration

**Package Installation:**
```bash
npm install @monaco-editor/react
npm install monaco-editor
```

**Lazy Loading (Reduce Initial Bundle Size):**
```tsx
// Lazy load Monaco editor (only loads when user navigates to lesson page)
import dynamic from 'next/dynamic';

const CodeEditor = dynamic(() => import('@/components/CodeEditor'), {
  ssr: false, // Disable SSR (Monaco requires browser APIs)
  loading: () => <Skeleton className="h-[400px]" />, // Show skeleton while loading
});
```

**Monaco Options:**
```tsx
const editorOptions = {
  fontSize: 14,
  lineNumbers: 'on',
  minimap: { enabled: false }, // Disable minimap (saves space)
  wordWrap: 'on', // Wrap long lines
  automaticLayout: true, // Auto-resize on window resize
  scrollBeyondLastLine: false, // Don't scroll past last line
  theme: 'vs-dark', // Dark theme (matches VibeEngineer brand)
  tabSize: 2, // 2-space indentation
  insertSpaces: true, // Use spaces, not tabs
  formatOnPaste: true, // Auto-format pasted code
  formatOnType: true, // Auto-format as user types
};
```

---

### Code Execution (Web Containers)

**Web Containers Setup (In-Browser Node.js):**
```tsx
// lib/code-execution.ts
import { WebContainer } from '@webcontainer/api';

let webcontainerInstance: WebContainer | null = null;

export async function initializeWebContainer() {
  if (!webcontainerInstance) {
    webcontainerInstance = await WebContainer.boot();
  }
  return webcontainerInstance;
}

export async function executeCode(code: string, language: string) {
  const container = await initializeWebContainer();
  
  if (language === 'javascript' || language === 'typescript') {
    // Write code to virtual filesystem
    await container.fs.writeFile('/index.js', code);
    
    // Execute code
    const process = await container.spawn('node', ['/index.js']);
    
    // Capture output
    let output = '';
    process.output.pipeTo(new WritableStream({
      write(chunk) {
        output += chunk;
      }
    }));
    
    await process.exit;
    return { output, exitCode: process.exitCode };
  } else {
    throw new Error(`Language ${language} not supported yet`);
  }
}
```

**Fallback for Unsupported Languages (Swift, Python):**
```tsx
// For MVP, show placeholder for Swift/Python
if (language === 'swift' || language === 'python') {
  return {
    output: 'Code execution for ${language} coming soon! (Sprint 3)',
    exitCode: 0,
  };
}
```

---

### Console Output Component

**Console Design:**
```tsx
// app/components/ConsoleOutput.tsx
export function ConsoleOutput({ output }: { output: string }) {
  return (
    <div className="console-output bg-gray-900 text-white p-4 rounded-lg font-mono text-sm">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">Console Output</h3>
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => navigator.clipboard.writeText(output)}
        >
          Copy
        </Button>
      </div>
      <pre className="whitespace-pre-wrap">{output || 'Run code to see output...'}</pre>
    </div>
  );
}
```

**Error Highlighting:**
```tsx
// Highlight errors in red
const formattedOutput = output.split('\n').map((line, index) => {
  if (line.includes('Error') || line.includes('Exception')) {
    return <span key={index} className="text-red-500">{line}</span>;
  }
  return <span key={index}>{line}</span>;
});
```

---

### Files to Create/Modify

**New Files:**
- `app/components/CodeEditor.tsx` — Monaco editor component
- `app/components/ConsoleOutput.tsx` — Console output display
- `app/hooks/useUpdateCodeProgress.ts` — React Query mutation for code auto-save
- `lib/code-execution.ts` — Web Containers integration
- `lib/monaco-loader.ts` — Monaco lazy loading helper

**Modified Files:**
- `app/lessons/[slug]/page.tsx` — Integrate CodeEditor component
- `lib/api/progress.ts` — Add `updateCodeProgress()` API function
- `app/api/progress/code/route.ts` — API route to save code progress

**Package Installations:**
```bash
npm install @monaco-editor/react
npm install monaco-editor
npm install @webcontainer/api
```

---

### Database Schema (Code Progress)

**Update `user_progress` table:**
```sql
-- user_progress table already exists (Sprint 1)
-- Add code_progress column (JSONB)
ALTER TABLE user_progress
ADD COLUMN code_progress JSONB DEFAULT '{}';

-- Example code_progress structure:
-- {
--   "exercise-1": { "code": "console.log('Hello');", "updated_at": "2026-03-03T10:00:00Z" },
--   "exercise-2": { "code": "const x = 10;", "updated_at": "2026-03-03T11:00:00Z" }
-- }
```

**API Route to Save Code:**
```ts
// app/api/progress/code/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId, exerciseId, code } = await request.json();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  // Update code_progress (merge with existing)
  const { data, error } = await supabase
    .from('user_progress')
    .update({
      code_progress: {
        [exerciseId]: {
          code,
          updated_at: new Date().toISOString(),
        },
      },
    })
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId);
  
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
```

---

### Testing Strategy

**Manual Testing Steps:**

1. **Basic Editor:**
   - Navigate to `/lessons/intro-to-nextjs`
   - Code editor loads with starter code
   - Type `console.log('Hello')` → Syntax highlighting works
   - Monaco dark theme applied (black background, white text)

2. **Code Execution:**
   - Write code: `console.log('Hello, World!');`
   - Click "Run Code" button
   - Console output shows: `Hello, World!`
   - Write buggy code: `console.log(undefinedVariable);`
   - Click "Run Code"
   - Console output shows error in red: `ReferenceError: undefinedVariable is not defined`

3. **Code Persistence:**
   - Write code: `const x = 10; console.log(x);`
   - Wait 10 seconds (auto-save triggers)
   - Refresh page
   - Code persists (editor shows `const x = 10; console.log(x);`)

4. **Reset Functionality:**
   - Modify starter code
   - Click "Reset" button
   - Code reverts to original starter code

5. **Mobile Testing:**
   - Open lesson on iPad (Safari)
   - Code editor scales to fit screen
   - Font size readable (14px minimum)
   - On iPhone (<768px) → Editor hidden (show "Use tablet/desktop to code" message)

**Edge Cases to Test:**
- Starter code is empty string → Editor shows placeholder "Write your code here..."
- Code execution times out (infinite loop) → Show error after 5 seconds
- Web Containers not supported (Safari <16) → Show fallback message
- Code contains special characters (`<`, `>`, `&`) → Properly escaped in console output

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/lesson-page.png`  
- Code editor positioned in center column (desktop)
- Editor height: 400px (fits above console output)
- Console output below editor (200px height)
- "Run Code" button above console (green color)

**Design Specs (from UX Design doc, Section 4.2):**
- **Editor background:** `#1E1E1E` (Monaco vs-dark theme default)
- **Editor text:** `#D4D4D4` (Monaco default)
- **Console background:** `#0F172A` (gray-900)
- **Console text:** `#F1F5F9` (gray-100)
- **Error text:** `#EF4444` (red-500)
- **Run Code button:** `#10B981` (green-500)

**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
- Interactive code editor demo
- Test run code, see console output

---

## Risks & Mitigation

### Risk 1: Monaco Editor Bundle Size Too Large
**Impact:** High — Slow page load (<3s requirement violated)  
**Likelihood:** Medium — Monaco is ~3MB uncompressed  
**Mitigation:**
- Lazy load Monaco (use `next/dynamic` with `ssr: false`)
- Enable code splitting (Monaco loads only when user navigates to lesson page)
- Use Monaco CDN (load from external CDN instead of bundling)
- Defer Monaco loading until user clicks "Code" tab (if using tabs)

### Risk 2: Web Containers Browser Compatibility Limited
**Impact:** High — Safari <16, Firefox <100 not supported  
**Likelihood:** High — 20-30% of users may have unsupported browsers  
**Mitigation:**
- Show browser compatibility warning on lesson page
- Fallback to cloud VM (defer to Sprint 3, requires backend API)
- Detect browser support: `if (!('WebContainer' in window)) { showFallback(); }`
- Recommend Chrome/Edge for best experience

### Risk 3: Code Execution Security (XSS, Infinite Loops)
**Impact:** High — User runs malicious code, crashes browser  
**Likelihood:** Low — Web Containers sandboxed by default  
**Mitigation:**
- Web Containers run in isolated iframe (cannot access parent page)
- Set execution timeout (5 seconds max, kill process after)
- Disable network access in Web Containers (no fetch, XMLHttpRequest)
- Monitor for infinite loops (detect if no output after 5 seconds)

### Risk 4: Swift/Python Execution Not Supported Yet
**Impact:** Medium — iOS track learners cannot run Swift code  
**Likelihood:** High — Web Containers supports Node.js only  
**Mitigation:**
- MVP: Show placeholder "Swift execution coming soon!"
- Sprint 3: Integrate cloud VM (run Swift/Python on backend)
- Alternative: Use online Swift playground embed (SwiftFiddle)

---

## Notes

### Open Questions
- **Q:** Do we need code autocomplete (IntelliSense)?  
  **A:** Nice-to-have, defer to Sprint 3. Monaco has built-in autocomplete, enable in config.

- **Q:** Do we need code formatting (Prettier)?  
  **A:** Yes, but defer to Sprint 3. MVP uses Monaco's built-in formatting (Shift+Alt+F).

- **Q:** Do we need multi-file editing (e.g., `index.js` + `utils.js`)?  
  **A:** No, MVP uses single-file exercises. Defer to Sprint 4.

### Future Enhancements (Post-MVP)
- **Autocomplete (IntelliSense)** — Monaco built-in, enable with `quickSuggestions: true`
- **Code formatting** — Integrate Prettier API, format on save (Cmd+S)
- **Multi-file editing** — Tabs for `index.js`, `utils.js`, `styles.css`
- **Vim/Emacs keybindings** — Monaco supports custom keybindings
- **Collaborative editing** — Real-time code sharing (like Google Docs)
- **Code snippets** — Pre-defined snippets (e.g., type `log` → `console.log()`)
- **Diff view** — Compare user code to solution code (side-by-side)

### Design System Components to Use
- `Button` — "Run Code", "Reset" buttons
- `Skeleton` — Loading state while Monaco initializes
- `Card` — Wrap console output in Card component
- `Badge` — Show language badge ("JavaScript", "TypeScript")

### Related Stories
- **Story 2-04 (Lesson Page Layout):** Integrates CodeEditor into 3-column layout
- **Story 2-07 (Progress Tracking API):** Backend API for saving code progress
- **Story 3-06 (Admin CMS: Lesson Editor):** Instructors use Monaco to write lesson code

---

**Estimated Time:** 9-10 hours  
**Complexity:** High (Monaco integration, Web Containers, code execution)  
**Confidence:** Medium (some unknowns with Web Containers browser support)

**Ready to Start:** ✅ Yes (Sprint 1 complete, design system ready)  
**Blockers:** None (can use Monaco + console.log only if Web Containers not ready)
