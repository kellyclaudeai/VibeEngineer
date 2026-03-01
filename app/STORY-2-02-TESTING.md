# Story 2-02: Code Editor - Testing Guide

## Overview
This guide covers manual testing for the CodeEditor component implementation.

## Prerequisites
- Chrome or Edge browser (WebContainer support required)
- Node.js 20+ and npm installed
- Local development server running (`npm run dev`)

## Test Environment Setup

### 1. Start Development Server
```bash
cd /Users/austenallred/clawd/bmad-factory/projects/vibe-engineer/app
npm run dev
```

### 2. Create Test Lesson with Code Template
You'll need a lesson with a code template in the database. The `code_template` field should have this structure:

```json
{
  "language": "javascript",
  "code": "console.log('Hello, VibeEngineer!');\n\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet('Student'));"
}
```

## Manual Test Cases

### Test 1: Basic Editor Rendering
**Steps:**
1. Navigate to a lesson with a code template
2. Verify Monaco editor renders with syntax highlighting
3. Check editor shows line numbers
4. Verify dark theme is applied

**Expected:**
✅ Monaco editor loads within 2 seconds
✅ Syntax highlighting works (keywords, strings, comments colored)
✅ Line numbers visible on left
✅ Dark background (#1E1E1E) with light text

---

### Test 2: Syntax Highlighting (4 Languages)

#### JavaScript
**Code to test:**
```javascript
const greeting = 'Hello World';
console.log(greeting);

function add(a, b) {
  return a + b;
}
```

**Expected:**
✅ `const`, `function`, `return` highlighted as keywords
✅ String `'Hello World'` highlighted
✅ Function names colored differently

#### TypeScript
**Code to test:**
```typescript
interface User {
  name: string;
  age: number;
}

const user: User = {
  name: 'Alice',
  age: 25
};

console.log(user);
```

**Expected:**
✅ `interface`, `string`, `number` highlighted as type keywords
✅ Type annotations colored correctly

#### Python (Placeholder)
**Steps:**
1. Change language badge to Python (if you have a Python lesson)
2. Try to run code

**Expected:**
✅ Message: "Python execution coming soon!"

#### Swift (Placeholder)
**Steps:**
1. Change language badge to Swift (if you have a Swift lesson)
2. Try to run code

**Expected:**
✅ Message: "Swift execution coming soon!"

---

### Test 3: Code Execution (JavaScript)

#### Simple Console Log
**Code:**
```javascript
console.log('Hello, VibeEngineer!');
```

**Steps:**
1. Paste code into editor
2. Click "Run Code" button (or press Cmd/Ctrl+Enter)
3. Check console output below editor

**Expected:**
✅ Console shows: "Hello, VibeEngineer!"
✅ Execution time displayed (< 500ms)
✅ Green checkmark: "✓ Executed in XXms"

#### Math Operations
**Code:**
```javascript
const a = 10;
const b = 20;
console.log('Sum:', a + b);
console.log('Product:', a * b);
```

**Expected:**
✅ Console shows both lines:
```
Sum: 30
Product: 200
✓ Executed in XXms
```

#### Multiple Console Logs
**Code:**
```javascript
for (let i = 1; i <= 5; i++) {
  console.log('Number:', i);
}
```

**Expected:**
✅ Console shows all 5 lines
✅ No truncation

---

### Test 4: Error Handling

#### Syntax Error
**Code:**
```javascript
console.log('Missing closing quote);
```

**Expected:**
✅ Console shows error in red
✅ Error message contains "SyntaxError"

#### Runtime Error
**Code:**
```javascript
console.log(undefinedVariable);
```

**Expected:**
✅ Console shows error in red
✅ Error message: "ReferenceError: undefinedVariable is not defined"

#### Infinite Loop (Timeout)
**Code:**
```javascript
while (true) {
  // Infinite loop
}
```

**Expected:**
✅ Execution stops after 5 seconds
✅ Error message: "Execution timeout (5 seconds)"

---

### Test 5: Code Persistence (Auto-Save)

**Steps:**
1. Write code in editor:
   ```javascript
   console.log('Test persistence');
   ```
2. Wait 2 seconds (watch for "Saving..." indicator)
3. Verify "Saved Xs ago" appears
4. Refresh page (Cmd/Ctrl+R)
5. Check if code is still there

**Expected:**
✅ Code auto-saves after 2 seconds
✅ "Saved just now" message appears
✅ Code persists after page refresh

---

### Test 6: Manual Save (Cmd/Ctrl+S)

**Steps:**
1. Write code in editor
2. Press Cmd/Ctrl+S (Mac) or Ctrl+S (Windows/Linux)
3. Check browser console for "Code saved manually" log

**Expected:**
✅ Code saves immediately (no 2-second delay)
✅ "Saved just now" appears
✅ No browser "Save Page" dialog opens (default prevented)

---

### Test 7: Keyboard Shortcuts

#### Cmd/Ctrl+Enter (Run Code)
**Steps:**
1. Write code: `console.log('Shortcut test');`
2. Press Cmd/Ctrl+Enter

**Expected:**
✅ Code executes without clicking "Run Code" button
✅ Console output appears

#### Cmd/Ctrl+S (Save)
**Steps:**
1. Write code
2. Press Cmd/Ctrl+S

**Expected:**
✅ Code saves immediately
✅ Timestamp updates

#### Tab (Indent)
**Steps:**
1. Type code with indentation
2. Press Tab at start of line

**Expected:**
✅ Line indents by 2 spaces (not 4)

---

### Test 8: Reset Functionality

**Steps:**
1. Modify starter code significantly
2. Click "Reset" button
3. Confirm reset in dialog

**Expected:**
✅ Confirmation dialog appears
✅ Code reverts to initial template
✅ Saved code updated

**Steps (Cancel):**
1. Modify code
2. Click "Reset"
3. Click "Cancel" in dialog

**Expected:**
✅ Code remains unchanged

---

### Test 9: Console Features

#### Clear Console
**Steps:**
1. Run code to generate output
2. Click "Clear" button in console header

**Expected:**
✅ Console output clears
✅ Shows "Run code to see output..." placeholder

#### Copy Output
**Steps:**
1. Run code: `console.log('Copy this text');`
2. Click "Copy" button in console header
3. Paste into a text editor (Cmd/Ctrl+V)

**Expected:**
✅ Text "Copy this text" is copied to clipboard

---

### Test 10: Loading States

#### Editor Loading
**Steps:**
1. Navigate to lesson page (fresh load)
2. Observe Monaco editor initialization

**Expected:**
✅ "Loading editor..." skeleton appears
✅ Editor loads within 2 seconds

#### Code Running
**Steps:**
1. Write code: `for (let i = 0; i < 1000; i++) { console.log(i); }`
2. Click "Run Code"

**Expected:**
✅ Button shows "Running..." with spinner
✅ Button disabled during execution
✅ Purple "Running..." indicator in console header

---

### Test 11: Responsive Design

#### Desktop (1440px+)
**Steps:**
1. Resize browser to 1440px width
2. Check editor layout

**Expected:**
✅ Full Monaco editor visible
✅ No horizontal scrolling
✅ Console below editor

#### Tablet (768-1439px)
**Steps:**
1. Resize browser to 1024px width
2. Check editor layout

**Expected:**
✅ Monaco editor functional
✅ Console below editor
✅ "Cmd/Ctrl+Enter to run" hint visible

#### Mobile (<768px)
**Steps:**
1. Resize browser to 375px width (iPhone size)
2. Check editor layout

**Expected:**
✅ Monaco editor still renders (editable on mobile landscape)
✅ Warning message: "💡 Code editor works best on tablet or desktop (768px+ width)"
✅ Keyboard shortcut hints hidden

---

### Test 12: Dark Theme & Purple Accents

**Visual Inspection:**
- [ ] Editor background: Dark (#1E1E1E)
- [ ] Console background: Darker (#0F172A)
- [ ] "Run Code" button: Green (#10B981)
- [ ] Language badge: Purple accent
- [ ] Running indicator: Purple dot with pulse animation
- [ ] Success checkmark: Green
- [ ] Error text: Red (#EF4444)

---

### Test 13: Performance

#### Editor Initialization
**Measure:**
1. Open DevTools > Performance tab
2. Record page load
3. Navigate to lesson page
4. Check Monaco load time

**Expected:**
✅ Monaco editor loads in < 2 seconds
✅ No blocking render

#### Code Execution Speed
**Code:**
```javascript
const start = Date.now();
let sum = 0;
for (let i = 0; i < 100000; i++) {
  sum += i;
}
console.log('Sum:', sum);
console.log('Time:', Date.now() - start, 'ms');
```

**Expected:**
✅ Execution completes in < 500ms (for simple code)
✅ Execution time shown in console matches roughly

---

### Test 14: Browser Compatibility

#### Chrome (Supported)
**Expected:**
✅ All features work

#### Edge (Supported)
**Expected:**
✅ All features work

#### Firefox (Not Supported)
**Expected:**
⚠️ WebContainer may not work (show fallback error)

#### Safari (Not Supported)
**Expected:**
⚠️ WebContainer may not work (show fallback error)

**Note:** If WebContainer doesn't work, error message should be:
"WebContainer not supported in this browser. Please use Chrome or Edge."

---

## Edge Cases

### Empty Code
**Steps:**
1. Delete all code in editor
2. Click "Run Code"

**Expected:**
✅ No error
✅ Console shows empty output

### Very Long Output
**Code:**
```javascript
for (let i = 0; i < 1000; i++) {
  console.log('Line', i);
}
```

**Expected:**
✅ Console scrollable
✅ Auto-scrolls to bottom
✅ No performance issues

### Special Characters
**Code:**
```javascript
console.log('Special: <>&"\'');
console.log('Emoji: 🚀🎉');
```

**Expected:**
✅ Special characters render correctly
✅ No HTML escaping issues

---

## Accessibility Testing

### Keyboard Navigation
**Steps:**
1. Tab through editor controls
2. Arrow keys navigate code
3. Cmd/Ctrl+A selects all

**Expected:**
✅ All buttons focusable via Tab
✅ Focus indicators visible (purple outline)
✅ Arrow keys work in editor

### Screen Reader (Basic Support)
**Steps:**
1. Enable VoiceOver (Mac) or NVDA (Windows)
2. Navigate to code editor

**Expected:**
✅ "Code Editor" heading announced
✅ Language badge announced
✅ Buttons have labels ("Run Code", "Reset", "Clear", "Copy")

---

## Regression Testing

After any code changes, re-run these critical tests:
1. ✅ Basic editor rendering (Test 1)
2. ✅ JavaScript code execution (Test 3)
3. ✅ Error handling (Test 4)
4. ✅ Auto-save persistence (Test 5)
5. ✅ Keyboard shortcuts (Test 7)

---

## Known Issues / Future Improvements

### MVP Limitations:
- Python execution: Placeholder (coming Sprint 3)
- Swift execution: Placeholder (coming Sprint 3)
- No multi-file editing (coming Sprint 4)
- No code autocomplete (IntelliSense planned Sprint 3)
- No Prettier formatting (coming Sprint 3)

### Browser Compatibility:
- WebContainer requires Chrome 102+ or Edge 102+
- Safari support limited (no SharedArrayBuffer)
- Firefox support limited

---

## Reporting Bugs

If you find a bug during testing, report with:
1. Browser + version
2. Steps to reproduce
3. Expected vs. actual behavior
4. Screenshot (if visual bug)
5. Console errors (F12 > Console tab)

Example:
```
Bug: Code editor freezes after running infinite loop

Browser: Chrome 120.0.6099.109
Steps:
1. Write: while(true){}
2. Click "Run Code"
3. Wait 5 seconds

Expected: Timeout error after 5s
Actual: Browser tab freezes (no timeout)

Console Error:
Uncaught Error: Execution timeout
    at executor.ts:75
```

---

## Success Criteria (Story Definition of Done)

- [x] CodeEditor component renders with Monaco
- [x] Syntax highlighting works for 4 languages (JS, TS, Python, Swift)
- [x] Code execution works (Web Containers for JS/TS)
- [x] Console output displays (logs, errors, results)
- [x] Dark theme applied (purple accents)
- [x] Code templates load from lesson data
- [x] Code auto-saves to localStorage
- [x] Keyboard shortcuts functional (Cmd/Ctrl+S, Cmd/Ctrl+Enter)
- [x] Responsive design (minimum 768px recommended)
- [ ] Manual testing complete (use this guide)

**Test all 14 test cases above to mark manual testing complete.**
