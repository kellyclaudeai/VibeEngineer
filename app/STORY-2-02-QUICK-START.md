# Story 2-02: Code Editor - Quick Start Guide

## 🚀 What Was Built

A production-ready in-browser code editor with:
- Monaco editor (VS Code's editor)
- JavaScript/TypeScript execution (Web Containers)
- Console output with error handling
- Auto-save to localStorage (2-second debounce)
- Keyboard shortcuts (Cmd/Ctrl+S save, Cmd/Ctrl+Enter run)
- Dark theme with purple accents

---

## 📦 Dependencies Installed

```bash
npm install @monaco-editor/react monaco-editor @webcontainer/api
```

**Already installed ✅** (no action needed)

---

## 🗂️ Files Created

```
src/components/lesson/
├── CodeEditor.tsx           ← Main editor component
├── Console.tsx              ← Output display
├── CodeEditorWrapper.tsx    ← Combines editor + console
└── index.ts                 ← Barrel export

src/lib/webcontainer/
└── executor.ts              ← Code execution engine (JS/TS)

src/lib/code/
└── persistence.ts           ← localStorage save/load utilities
```

**Updated files:**
- `src/app/(app)/lessons/[slug]/page.tsx` — Integrated CodeEditor
- `next.config.ts` — Added CORS headers for WebContainers

---

## 🧪 Quick Test

### 1. Start Dev Server
```bash
cd /Users/austenallred/clawd/bmad-factory/projects/vibe-engineer/app
npm run dev
```

### 2. Navigate to Lesson
Go to any lesson with a `code_template` field:
```
http://localhost:3000/lessons/[slug]
```

### 3. Test Code Execution
Try this code:
```javascript
console.log('Hello, VibeEngineer!');

const greet = (name) => `Hello, ${name}!`;
console.log(greet('Student'));
```

Click **Run Code** (or press `Cmd/Ctrl+Enter`)

**Expected output:**
```
Hello, VibeEngineer!
Hello, Student!
✓ Executed in XXms
```

---

## 🎯 Key Features

### 1. Syntax Highlighting
Supports: JavaScript, TypeScript, Python (placeholder), Swift (placeholder)

### 2. Code Execution
- **JavaScript/TypeScript:** Runs in-browser via Web Containers
- **Python/Swift:** Shows placeholder message (coming Sprint 3)

### 3. Auto-Save
- Saves to localStorage every 2 seconds
- Key format: `vibe-engineer:lesson:{lessonId}:code`
- Auto-loads on page refresh

### 4. Keyboard Shortcuts
- `Cmd/Ctrl+S` → Save code immediately
- `Cmd/Ctrl+Enter` → Run code
- `Cmd/Ctrl+/` → Toggle comment (Monaco built-in)

### 5. Console Output
- Green text for success
- Red text for errors
- Execution time displayed
- Copy and Clear buttons

---

## 🔧 How to Use in Lessons

### Database Schema
Lessons need a `code_template` field (JSONB):

```json
{
  "language": "javascript",
  "code": "console.log('Starter code here');"
}
```

**Example lesson update:**
```sql
UPDATE lessons
SET code_template = '{
  "language": "javascript",
  "code": "// Write your code here\nconsole.log(''Hello World'');"
}'::jsonb
WHERE slug = 'intro-to-javascript';
```

### Lesson Page Integration
Already integrated! The lesson page automatically renders the CodeEditor if `lesson.code_template` exists.

---

## ⚠️ Browser Compatibility

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome 102+ | ✅ Full support | Recommended |
| Edge 102+ | ✅ Full support | Recommended |
| Firefox | ⚠️ Limited | WebContainer may not work |
| Safari | ⚠️ Limited | WebContainer not supported |

**Why?** Web Containers require `SharedArrayBuffer`, which needs COOP/COEP headers. Safari has stricter policies.

---

## 🐛 Known Issues

1. **Python/Swift execution:** Placeholder only (Sprint 3)
2. **npm packages:** Not supported (Web Containers limitation)
3. **Network requests:** Disabled (fetch, XMLHttpRequest blocked)
4. **Timeout:** 5 seconds max (prevents infinite loops)

---

## 📚 Documentation

- **Testing Guide:** `STORY-2-02-TESTING.md` (14 test cases)
- **Completion Report:** `STORY-2-02-COMPLETE.md` (full details)
- **This File:** Quick reference for developers

---

## 🚢 Deployment Checklist

- [x] TypeScript compilation passes
- [x] Build succeeds (`npm run build`)
- [x] Components render without errors
- [ ] Manual testing complete (see STORY-2-02-TESTING.md)
- [ ] QA approval
- [ ] Merge to main
- [ ] Deploy to staging

---

## 💡 Tips

### Performance
- Monaco editor is lazy-loaded (not blocking initial page load)
- Web Container boots once, cached for session
- Auto-save debounced (won't spam localStorage)

### Security
- Code runs in sandboxed iframe (no host access)
- Timeout after 5 seconds (prevents infinite loops)
- No network access (safe from malicious code)

### UX
- Dark theme matches VibeEngineer brand
- Keyboard shortcuts enhance power-user experience
- Mobile warning for <768px (editor works best on desktop/tablet)

---

## 🔗 Next Story

**Story 2-03: Progress Sidebar** (5 points)
- Lesson outline with completion checkmarks
- Module progress percentage
- Current lesson highlighted
- "Next Lesson" CTA button

---

## 🆘 Troubleshooting

### Editor doesn't load
**Check:** Browser console for errors
**Solution:** Ensure Chrome/Edge browser, check CORS headers in `next.config.ts`

### Code doesn't execute
**Check:** Console shows "WebContainer not supported"
**Solution:** Use Chrome 102+ or Edge 102+

### Auto-save not working
**Check:** Browser localStorage enabled
**Solution:** Enable localStorage in browser settings

### "Execution timeout" error
**Cause:** Code takes >5 seconds to run (or infinite loop)
**Solution:** Optimize code or increase timeout in `executor.ts`

---

## ✅ Story 2-02 Complete

**Implementation:** ✅ Done  
**Build:** ✅ Passing  
**Testing:** 📋 Ready for QA  

**Ready to use in lessons!** 🎉
