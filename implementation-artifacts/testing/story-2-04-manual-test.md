# Story 2-04: Lesson Page Layout - Manual Testing Guide

**Story:** Lesson Page Layout  
**Date:** 2026-02-28  
**Tester:** Amelia (Dev)

---

## Test Environment

**Browser:** Chrome (latest)  
**Device:** Desktop (1920x1080), Tablet (iPad), Mobile (iPhone)  
**URL:** `/lessons/[any-lesson-slug]`

---

## Test Cases

### 1. Desktop Layout (≥1440px)

**Test Steps:**
1. Open browser window to 1920x1080 (full desktop)
2. Navigate to any lesson page (e.g., `/lessons/intro-to-nextjs`)
3. Verify layout structure

**Expected Results:**
- ✅ 3-column layout visible
- ✅ Left column: Video player (40% width, ~768px)
- ✅ Center column: Code editor (40% width, ~768px)
- ✅ Right column: Progress sidebar (20% width, ~384px)
- ✅ All three components visible simultaneously
- ✅ 16px gap between columns
- ✅ Sidebar sticky (stays in place when scrolling main content)
- ✅ No horizontal scroll

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 2. Tablet Layout (768-1439px)

**Test Steps:**
1. Resize browser window to 1024px width (iPad landscape)
2. Verify layout adapts to 2-column

**Expected Results:**
- ✅ 2-column layout visible
- ✅ Left column: Video + Code editor stacked (70% width)
- ✅ Right column: Progress sidebar (30% width)
- ✅ Video player stacked above code editor (not side-by-side)
- ✅ Sidebar visible on right (not hidden)
- ✅ No horizontal scroll
- ✅ Smooth transition from desktop layout (no jumps)

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 3. Mobile Layout (<768px)

**Test Steps:**
1. Resize browser to 375px width (iPhone 13 portrait)
2. Verify tabbed interface appears

**Expected Results:**
- ✅ Tabs visible at top: "Video" | "Code" | "Progress"
- ✅ Active tab highlighted (purple underline)
- ✅ "Video" tab active by default
- ✅ Video player visible (code/progress hidden)
- ✅ Click "Code" tab → Code editor visible (video/progress hidden)
- ✅ Click "Progress" tab → Sidebar visible (video/code hidden)
- ✅ Tab switching instant (<100ms, no lag)
- ✅ No horizontal scroll
- ✅ Full width layout (no wasted space)

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 4. Component Communication

**Test Steps:**
1. Desktop layout (1440px+)
2. Play video for 30 seconds
3. Check if sidebar highlights current section

**Expected Results:**
- ✅ Sidebar shows current section indicator (if timestamps available)
- ✅ Click section in sidebar → Video seeks to that section (future)
- ✅ Progress updates in sidebar as video plays

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Component communication is placeholder in MVP.
Video time → sidebar highlighting will be implemented when section timestamps are added to data.
```

---

### 5. Loading States

**Test Steps:**
1. Navigate to lesson page with slow 3G network throttling
2. Verify skeleton loaders appear

**Expected Results:**
- ✅ Video player skeleton shows (pulsing gray box)
- ✅ Code editor skeleton shows (header + lines)
- ✅ Sidebar skeleton shows (progress bar + section list)
- ✅ All skeletons match final component layout
- ✅ Skeletons disappear when components load
- ✅ No layout shift (CLS < 0.1)

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 6. Error Boundaries

**Test Steps:**
1. Simulate component error (modify code to throw error)
2. Verify error boundary catches failure

**Expected Results:**
- ✅ Error message displays: "[Component] Failed to Load"
- ✅ Other components still render (isolated failure)
- ✅ "Retry" button appears
- ✅ "Refresh Page" button appears
- ✅ Error details collapsible (show/hide)
- ✅ Clicking "Retry" attempts to re-render component

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 7. Responsive Breakpoint Transitions

**Test Steps:**
1. Start at 1920px (desktop)
2. Slowly resize window down to 320px
3. Verify smooth transitions at breakpoints

**Expected Breakpoints:**
- 1440px: Desktop 3-column → Tablet 2-column
- 768px: Tablet 2-column → Mobile tabs

**Expected Results:**
- ✅ 1440px breakpoint: Smooth transition (no jumps)
- ✅ 768px breakpoint: Smooth transition (no jumps)
- ✅ All content visible at all sizes (no cut-off)
- ✅ No horizontal scroll at any width
- ✅ Components scale proportionally
- ✅ Text remains readable at all sizes

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 8. Accessibility (Keyboard Navigation)

**Test Steps:**
1. Navigate to lesson page
2. Press Tab repeatedly
3. Verify focus order

**Expected Focus Order:**
1. Video player controls (play/pause)
2. Video player timeline
3. Code editor
4. Code editor "Run" button
5. Sidebar sections (if clickable)

**Expected Results:**
- ✅ Tab cycles through interactive elements in logical order
- ✅ Focus indicator visible (purple outline)
- ✅ Shift+Tab navigates backwards
- ✅ Enter activates focused button
- ✅ Space plays/pauses video (when focused)
- ✅ ARIA labels present (`aria-label`, `role`)

**Status:** ⬜ Not Tested | ✅ Passed | ❌ Failed

**Notes:**
```
Tester notes here...
```

---

### 9. Edge Cases

**Test Case 9a: No Video**
- Lesson has no `video_url`
- Expected: Placeholder message "No Video Available"
- Status: ⬜ Not Tested | ✅ Passed | ❌ Failed

**Test Case 9b: No Code Template**
- Lesson has no `code_template`
- Expected: Placeholder message "No Code Exercise"
- Status: ⬜ Not Tested | ✅ Passed | ❌ Failed

**Test Case 9c: Very Tall Sidebar (50+ sections)**
- Sidebar content exceeds viewport height
- Expected: Sidebar scrolls independently (no double scrollbar)
- Status: ⬜ Not Tested | ✅ Passed | ❌ Failed

**Test Case 9d: Small Screen (320px width)**
- Minimum mobile width
- Expected: All content visible, no horizontal scroll
- Status: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## Browser Compatibility

**Chrome:** ⬜ Not Tested | ✅ Passed | ❌ Failed  
**Safari:** ⬜ Not Tested | ✅ Passed | ❌ Failed  
**Firefox:** ⬜ Not Tested | ✅ Passed | ❌ Failed  
**Edge:** ⬜ Not Tested | ✅ Passed | ❌ Failed  

**Mobile Safari (iOS):** ⬜ Not Tested | ✅ Passed | ❌ Failed  
**Chrome Mobile (Android):** ⬜ Not Tested | ✅ Passed | ❌ Failed  

---

## Performance Metrics

**Lesson Page Load Time:** _____ ms (target: <3000ms)  
**Layout Shift (CLS):** _____ (target: <0.1)  
**Time to Interactive (TTI):** _____ ms (target: <5000ms)  
**Mobile Tab Switch Time:** _____ ms (target: <100ms)

---

## Bugs Found

### Bug #1: [Title]
**Severity:** High | Medium | Low  
**Description:**
```
Detailed description of the bug...
```

**Steps to Reproduce:**
1. ...
2. ...

**Expected:** ...  
**Actual:** ...  

**Screenshot:** [Attach if available]

---

## Sign-Off

**Tester:** Amelia (Dev)  
**Date:** 2026-02-28  
**Overall Status:** ⬜ Not Started | 🟡 In Progress | ✅ All Tests Passed | ❌ Failures Found  

**Notes:**
```
Summary of testing session...
```

**Next Steps:**
- [ ] Fix bugs found during testing
- [ ] Re-test failed cases
- [ ] Deploy to staging for QA review
- [ ] Mark story as complete
