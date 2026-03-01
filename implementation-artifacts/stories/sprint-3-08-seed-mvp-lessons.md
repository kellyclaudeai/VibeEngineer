# Story 3-08: Seed MVP Lessons

**Sprint:** 3  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev) + Content Owner  
**Dependencies:** sprint-3-07 complete (Admin CMS publishing workflow)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer platform owner**,  
I want to **populate the MVP with 10 high-quality coding lessons**,  
So that **students have real content to learn from at launch**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **10 lessons created** — 5 Full-Stack lessons + 5 iOS lessons
- [ ] **Lessons published** — All 10 lessons have `status: 'published'`
- [ ] **Content complete** — Each lesson includes:
  - Title and description
  - Video URL (Cloudflare Stream ID)
  - Markdown content (lesson instructions)
  - Code template (starter code)
  - At least 1 exercise (coding challenge)
- [ ] **Proper ordering** — Lessons ordered correctly within modules (1-5)
- [ ] **Lessons visible** — All 10 lessons appear in student curriculum view
- [ ] **Free lesson marked** — First lesson of each track marked as `is_free: true`

### Non-Functional Requirements

- [ ] **Quality:** Videos are clear, audio is audible, no technical issues
- [ ] **Quality:** Markdown content is well-formatted (headings, lists, code blocks)
- [ ] **Quality:** Code templates are syntactically correct and run without errors
- [ ] **Consistency:** Lesson structure is consistent across all 10 lessons
- [ ] **Performance:** Each video <10 minutes (MVP target)
- [ ] **Testing:** Each lesson manually tested (watch video, run code, complete exercise)

### Definition of Done

- [ ] 10 lessons created via Admin CMS
- [ ] All videos uploaded to Cloudflare Stream
- [ ] All lessons published (status: 'published')
- [ ] Manual QA: Play each video, run starter code, test exercises
- [ ] Manual QA: Navigate curriculum as student, verify all lessons accessible
- [ ] Content spreadsheet created (lesson titles, descriptions, video IDs)
- [ ] Deployed to staging for final review

---

## Technical Details

### Lesson Content Plan

**Full-Stack Track (5 Lessons):**

1. **Lesson 1: Introduction to React** (Free)
   - **Video:** Overview of React, why it's popular, what we'll build
   - **Content:** Explain JSX, components, props
   - **Code template:** Simple React component (Hello World)
   - **Exercise:** Modify component to display student's name

2. **Lesson 2: React State and Hooks**
   - **Video:** Explain `useState`, `useEffect` hooks
   - **Content:** State management basics, when to use hooks
   - **Code template:** Counter component with `useState`
   - **Exercise:** Build a toggle switch component

3. **Lesson 3: Building Forms in React**
   - **Video:** Controlled components, form validation
   - **Content:** Input handling, submit events
   - **Code template:** Basic form with email input
   - **Exercise:** Add password field with validation

4. **Lesson 4: API Calls with Fetch**
   - **Video:** How to fetch data from APIs, handle loading states
   - **Content:** `fetch()` API, async/await, error handling
   - **Code template:** Fetch user data from API
   - **Exercise:** Display fetched data in a list

5. **Lesson 5: Deploying to Vercel**
   - **Video:** Push to GitHub, connect to Vercel, deploy
   - **Content:** Vercel setup, environment variables
   - **Code template:** Next.js project ready to deploy
   - **Exercise:** Deploy your own project

**iOS Track (5 Lessons):**

1. **Lesson 1: Introduction to Swift** (Free)
   - **Video:** Swift basics, Xcode setup, first app
   - **Content:** Variables, constants, basic types
   - **Code template:** Hello World Swift program
   - **Exercise:** Print student's name and age

2. **Lesson 2: Swift Functions and Control Flow**
   - **Video:** Functions, if/else, loops
   - **Content:** Function syntax, conditionals, for/while loops
   - **Code template:** Function that calculates sum
   - **Exercise:** Write function to check if number is even

3. **Lesson 3: SwiftUI Basics**
   - **Video:** Build first SwiftUI view
   - **Content:** View modifiers, stacks, text/image
   - **Code template:** Simple SwiftUI view with Text
   - **Exercise:** Add Image and VStack

4. **Lesson 4: SwiftUI State Management**
   - **Video:** @State, @Binding, data flow
   - **Content:** State property wrapper, two-way binding
   - **Code template:** Button that toggles state
   - **Exercise:** Build a counter app

5. **Lesson 5: Building a List View**
   - **Video:** List, ForEach, navigation
   - **Content:** Dynamic lists, navigation links
   - **Code template:** List of items
   - **Exercise:** Add navigation to detail view

---

### Implementation Approach

**1. Create Lesson Seeding Script:**
```typescript
// scripts/seed-lessons.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const lessons = [
  // Full-Stack Track
  {
    title: 'Introduction to React',
    description: 'Learn the basics of React, JSX, and components',
    track_id: 'full-stack-track-id',
    module_id: 'full-stack-module-1-id',
    order_in_module: 1,
    video_url: 'cloudflare-stream-id-1',
    content: `
# Introduction to React

React is a JavaScript library for building user interfaces. In this lesson, you'll learn:

- What is React and why it's popular
- How JSX works
- Creating your first component

## What is React?

React is a declarative, efficient, and flexible JavaScript library developed by Facebook...

## JSX Basics

JSX stands for JavaScript XML. It allows us to write HTML-like code in JavaScript...

\`\`\`javascript
const element = <h1>Hello, World!</h1>;
\`\`\`

## Exercise

Modify the component below to display your name instead of "World".
    `,
    code_template: `
import React from 'react';

function HelloWorld() {
  return (
    <div>
      <h1>Hello, World!</h1>
      <p>Welcome to React!</p>
    </div>
  );
}

export default HelloWorld;
    `,
    exercises: [
      {
        title: 'Display Your Name',
        instructions: 'Change "World" to your name',
        starter_code: 'function HelloWorld() { ... }',
        solution: 'function HelloWorld() { return <h1>Hello, Alice!</h1>; }',
      },
    ],
    is_free: true,
    status: 'published',
  },
  
  // Add remaining 9 lessons...
  
  // iOS Track
  {
    title: 'Introduction to Swift',
    description: 'Learn Swift basics and write your first program',
    track_id: 'ios-track-id',
    module_id: 'ios-module-1-id',
    order_in_module: 1,
    video_url: 'cloudflare-stream-id-6',
    content: `
# Introduction to Swift

Swift is Apple's modern programming language for iOS, macOS, and more...

## Variables and Constants

\`\`\`swift
let name = "Alice"  // constant
var age = 25        // variable
\`\`\`

## Exercise

Print your name and age to the console.
    `,
    code_template: `
import Foundation

let name = "World"
let age = 0

print("Hello, \\(name)! You are \\(age) years old.")
    `,
    exercises: [
      {
        title: 'Print Your Details',
        instructions: 'Update name and age variables',
        starter_code: 'let name = "World"',
        solution: 'let name = "Alice"; let age = 25',
      },
    ],
    is_free: true,
    status: 'published',
  },
  
  // ... remaining lessons
];

async function seedLessons() {
  console.log('Seeding lessons...');
  
  for (const lesson of lessons) {
    const { data, error } = await supabase
      .from('lessons')
      .insert(lesson)
      .select()
      .single();
    
    if (error) {
      console.error(`Error seeding lesson "${lesson.title}":`, error);
    } else {
      console.log(`✓ Seeded: ${lesson.title}`);
    }
  }
  
  console.log('Lesson seeding complete!');
}

seedLessons();
```

**Run seeding script:**
```bash
# Install ts-node (if not already installed)
npm install -D ts-node

# Run script
npx ts-node scripts/seed-lessons.ts
```

**2. Upload Videos to Cloudflare Stream:**

**Content Owner Tasks:**
1. Record 10 videos (screen recording with voiceover)
2. Upload to Cloudflare Stream:
   - Dashboard → Stream → Upload
   - Copy video ID (e.g., `abc123xyz`)
   - Paste into seeding script (`video_url` field)

**Video Guidelines:**
- Duration: 5-10 minutes each
- Resolution: 1920x1080 (Full HD)
- Format: MP4, MOV
- Audio: Clear, audible, no background noise
- Content: Screen recording (code editor + terminal)

**3. Create Lesson Content Spreadsheet:**

| Lesson # | Title | Track | Video ID | Status | Free |
|----------|-------|-------|----------|--------|------|
| 1 | Introduction to React | Full-Stack | abc123 | Published | Yes |
| 2 | React State and Hooks | Full-Stack | def456 | Published | No |
| 3 | Building Forms in React | Full-Stack | ghi789 | Published | No |
| ... | ... | ... | ... | ... | ... |

**4. Manual Testing Checklist:**

For each lesson:
- [ ] Video plays correctly (no buffering, audio clear)
- [ ] Markdown content renders correctly (headings, code blocks, lists)
- [ ] Code template runs without syntax errors
- [ ] Exercise instructions are clear
- [ ] Lesson appears in correct order in curriculum

---

### Content Creation Timeline

**Day 1 (Monday 3/10):**
- Write lesson scripts (10 lessons × 1 hour = 10 hours)
- Outline video structure, prepare code examples

**Day 2-3 (Tuesday-Wednesday 3/11-3/12):**
- Record videos (10 lessons × 2 hours = 20 hours)
- Upload to Cloudflare Stream

**Day 4 (Thursday 3/13):**
- Edit videos (trim intros/outros, fix audio)
- Write markdown content for each lesson

**Day 5 (Friday 3/14):**
- Create lessons via Admin CMS
- Publish lessons
- Manual QA (test each lesson)

**Total estimated time:** 40-50 hours (Content Owner)  
**Dev time (Amelia):** 5 hours (seeding script, CMS support, QA)

---

### Database Schema (No Changes Required)

Existing `lessons` table schema supports all required fields:
- `title`, `description` ✅
- `module_id`, `order_in_module` ✅
- `video_url` ✅
- `content` (markdown) ✅
- `code_template` ✅
- `exercises` (JSONB) ✅
- `is_free`, `status` ✅

---

### Testing Strategy

**Manual Testing (Per Lesson):**
1. Navigate to `/curriculum` as student
2. Click lesson → Verify video loads and plays
3. Read markdown content → Verify formatting correct
4. Run starter code → Verify no syntax errors
5. Complete exercise → Verify instructions clear

**End-to-End Test (Full Curriculum):**
1. Navigate to `/dashboard` → See 2 tracks (Full-Stack, iOS)
2. Click "Full-Stack" → See 5 lessons listed
3. Complete Lesson 1 (free) → Progress tracked
4. Attempt Lesson 2 → Paywall appears
5. Subscribe → All lessons unlocked
6. Complete Lesson 2 → Progress tracked

**Quality Checklist:**
- [ ] No typos in lesson titles/descriptions
- [ ] Video audio is clear and understandable
- [ ] Code examples follow best practices
- [ ] Exercises are achievable for beginners
- [ ] Lesson difficulty increases gradually (1 → 5)

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/curriculum-view.png`  
**Example Lesson:** See `/planning-artifacts/prototypes/sample-lesson.md`  

**Lesson Structure:**
```
Title: Introduction to React
Description: Learn the basics of React, JSX, and components

[Video Player]

## What You'll Learn
- React basics
- JSX syntax
- Components

[Markdown Content]

## Exercise
Modify the component below...

[Code Editor]
```

---

## Risks & Mitigation

**Risk 1:** Content creation timeline slips (videos not ready by Friday 3/14)  
**Mitigation:** Start content creation Monday 3/10. Weekly check-ins. If delayed, launch with 5 lessons (Full-Stack only).

**Risk 2:** Video quality poor (audio unclear, screen hard to read)  
**Mitigation:** Record 1 test video first, review with team, adjust recording setup.

**Risk 3:** Exercise complexity too high (students frustrated)  
**Mitigation:** Test exercises with beginner developer. Simplify if completion rate <80%.

**Risk 4:** Cloudflare Stream upload issues (slow upload, encoding errors)  
**Mitigation:** Upload videos during Day 2-3. If issues, use Vimeo as fallback.

---

## Dependencies

**Blocked by:**
- Story 3-07 (Admin CMS: Publishing) — Cannot publish lessons until workflow exists

**Blocks:**
- None (final Sprint 3 story)

---

## Content Owner Responsibilities

**Who:** [TBD - ASSIGN BY MONDAY 3/3]  
**Time commitment:** 40-50 hours (March 10-14, 2026)

**Tasks:**
1. Write 10 lesson scripts (outlines + code examples)
2. Record 10 videos (screen recording with voiceover)
3. Upload videos to Cloudflare Stream (get video IDs)
4. Write markdown content for each lesson
5. Create exercises (instructions + starter code)
6. Use Admin CMS to create and publish lessons
7. Manual QA (test each lesson as student)

**Deliverables:**
- 10 video files (MP4, 1920x1080, 5-10 min each)
- 10 lesson markdown files (content + exercises)
- Lesson content spreadsheet (titles, video IDs, status)

**Support:**
- Amelia (Dev): Help with Admin CMS, technical issues
- Product Lead: Approve lesson structure, provide feedback

---

## Notes

- **Estimated time (Dev):** 5 hours (2h seeding script, 2h CMS support, 1h QA)
- **Estimated time (Content Owner):** 40-50 hours (scripting, recording, editing, publishing)
- **Production considerations:**
  - Add lesson ratings (students rate lessons 1-5 stars)
  - Add lesson bookmarks (students save favorite lessons)
  - Add lesson comments (Q&A section below each lesson)
  - Add lesson transcripts (auto-generated from video)
- **Post-launch:**
  - Collect feedback on lesson quality
  - Iterate on exercises based on completion rates
  - Add 5 more lessons per track (Sprint 5-6)
- **Next action:** Once Story 3-08 is complete, Sprint 3 is done! Move to Sprint 4 (Polish & Launch).

---

**Reference Documentation:**
- Cloudflare Stream: https://developers.cloudflare.com/stream/
- Markdown Guide: https://www.markdownguide.org/
- React Docs: https://react.dev/
- Swift Docs: https://docs.swift.org/swift-book/
