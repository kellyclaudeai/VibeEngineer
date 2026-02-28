# VibeEngineer — Product Requirements Document (PRD)

**Project ID:** vibe-engineer  
**Version:** 1.0  
**Date:** 2026-02-28  
**Author:** John (Product Manager)  
**Status:** Draft for Review  

---

## 1. Executive Summary

### Product Vision

VibeEngineer transforms self-taught developers and bootcamp graduates into professional software engineers through an interactive, project-based curriculum that delivers the rigorous engineering education traditionally found only in university CS programs—without the 4-year commitment. We bridge the gap between "can build things" and "can architect scalable systems," providing deep coverage of fundamentals, system design, architecture patterns, and engineering practices across full-stack web and iOS development.

### Target Users & Problem Statement

**Primary Users:** Vibe coders aged 22-35—self-taught developers, bootcamp graduates, and product builders who can ship working applications but lack the formal engineering foundations required for senior roles at top tech companies. They struggle with system design interviews, architectural decisions, and scalability thinking.

**Problem:** Existing education options fail to meet their needs:
- **Bootcamps** teach frameworks but skip engineering depth (system design, architecture, distributed systems)
- **YouTube tutorials** are scattered, shallow, and lack structured progression
- **Universities** require 4-year commitments with irrelevant coursework
- **Online courses** (Udemy, Coursera) focus on surface-level framework tutorials, not rigorous engineering education

VibeEngineer solves this by combining project-based learning with comprehensive engineering education—from fundamentals through advanced system design—while respecting that our users already know how to build.

### Success Criteria

**Year 1:** 500 paying subscribers, $150K ARR  
**Year 2:** 2,000 paying subscribers, $600K ARR  
**Year 3:** 5,000 paying subscribers, $1.5M ARR  

**Key metrics:** 15-20% free-to-paid conversion, <5% monthly churn, 40%+ course completion rate, 4.5+ average lesson rating.

---

## 2. Goals & Success Metrics

### User Acquisition Targets

| Metric | Year 1 | Year 2 | Year 3 |
|--------|--------|--------|--------|
| Total free signups | 2,500 | 10,000 | 25,000 |
| Paying subscribers | 500 | 2,000 | 5,000 |
| Free → Paid conversion | 20% | 20% | 20% |
| Organic traffic (monthly) | 5,000 | 20,000 | 50,000 |

### Conversion Metrics

**Free Trial Journey:**
- Free lesson completion rate: **60%+** (of signups)
- Lesson → Paywall conversion: **20%** (of completers)
- Cart abandonment rate: **<40%**
- Annual vs monthly split: **35% annual / 65% monthly** (target: increase annual to 50% by Y2)

**Activation Metrics:**
- Time to first code execution: **<3 minutes** from signup
- First lesson completion: **<60 minutes** median time
- Return rate after free lesson: **40%+** within 7 days

### Retention Metrics

**Churn:**
- Monthly churn: **<5%** (target: 3% by Y2)
- Annual renewal rate: **>70%**

**Engagement:**
- Lessons completed per active user per month: **4+** (1/week)
- Course completion rate: **40%+** (complete at least one full track)
- Weekly active users (WAU) / Monthly active users (MAU): **>0.4**
- Session length: **45+ minutes** median

**Progress Milestones:**
- Module 1 completion: **70%** of subscribers
- Full track completion: **40%** of subscribers
- Both tracks completion: **15%** of subscribers

### Revenue Targets

| Metric | Year 1 | Year 2 | Year 3 |
|--------|--------|--------|--------|
| ARR | $150K | $600K | $1.5M |
| ARPU (annual) | $300 | $300 | $300 |
| MRR | $12.5K | $50K | $125K |
| Monthly subscribers | 325 | 1,300 | 3,250 |
| Annual subscribers | 175 | 700 | 1,750 |

**Pricing:**
- Monthly: $50/month
- Annual: $250/year (58% discount, equivalent to $20.83/month)

### Learning Outcome Metrics

**Skill Assessments:**
- Pre-course skill level: Track baseline scores
- Post-module improvement: **30%+ increase** in assessment scores
- System design proficiency: **80%+** pass rate on final assessments

**User Satisfaction:**
- Net Promoter Score (NPS): **50+**
- Lesson rating average: **4.5/5**
- "Would recommend" rate: **80%+**

---

## 3. User Stories

### Epic 1: Discovery & Free Trial Experience

#### Story 1.1: Discover Platform
**As a** vibe coder searching for engineering education  
**I want to** land on a clear, compelling homepage that explains how VibeEngineer will transform me into a professional engineer  
**So that** I understand the value proposition and am motivated to try the free lesson  

**Acceptance Criteria:**
- [ ] Homepage loads in <2 seconds
- [ ] Hero section communicates core value prop in <10 words
- [ ] "Before → After" transformation clearly illustrated (vibe coder → software engineer)
- [ ] Clear CTA: "Start Free Lesson" button above fold
- [ ] Social proof displayed (testimonials, completion stats)
- [ ] Curriculum overview shows both tracks (Full-Stack, iOS)
- [ ] Pricing clearly visible (no hidden costs)
- [ ] Mobile-responsive design (works on all screen sizes)

**Edge Cases:**
- User arrives from mobile device → responsive layout adapts
- User has ad blocker → page still loads fully
- User on slow connection → progressive enhancement, core content loads first

---

#### Story 1.2: Sign Up for Free Lesson
**As a** prospective learner  
**I want to** quickly create an account and access the free lesson  
**So that** I can evaluate the teaching quality before committing to payment  

**Acceptance Criteria:**
- [ ] Signup requires only email + password (no payment info)
- [ ] Email verification sent immediately upon signup
- [ ] Can access free lesson immediately (email verification required for paid upgrade, not free access)
- [ ] OAuth options available: Google, GitHub
- [ ] Form validation prevents invalid emails, weak passwords (<8 chars)
- [ ] Password requirements clearly stated (min 8 chars, 1 number, 1 special char recommended)
- [ ] User redirected to free lesson immediately after signup
- [ ] Account creation takes <30 seconds

**Edge Cases:**
- Email already exists → show "Account exists, please log in" with reset password link
- OAuth provider fails → fallback to manual email/password
- User abandons signup mid-flow → save progress in localStorage, resume on return
- Email verification link expires → user can request new verification email

---

#### Story 1.3: Complete Free Lesson
**As a** new user  
**I want to** experience a full VibeEngineer lesson (video + interactive code + exercises)  
**So that** I can evaluate teaching quality and decide if the platform is worth paying for  

**Acceptance Criteria:**
- [ ] Free lesson is 45-60 minutes of content (full experience, no abbreviated version)
- [ ] Includes all features: video player, Monaco code editor, live preview, exercises
- [ ] Progress auto-saves (can pause and resume)
- [ ] Code executes in real-time (<500ms latency)
- [ ] Video quality adapts to bandwidth (auto-resolution switching)
- [ ] Completion badge awarded at end
- [ ] Clear CTA at end: "Continue Learning - Unlock All Lessons" → leads to pricing page
- [ ] Progress tracked in user profile (100% completion triggers paywall modal)

**Edge Cases:**
- User closes browser mid-lesson → progress saved, resumes at same point
- Code execution times out (>5s) → show error message, allow retry
- Video fails to load → show troubleshooting guide (check connection, disable ad blocker)
- User completes lesson but doesn't convert → email drip campaign triggers (Days 1, 3, 7)

---

### Epic 2: Subscription & Payment

#### Story 2.1: Encounter Paywall
**As a** user who completed the free lesson  
**I want to** clearly understand what I get with a paid subscription and the pricing options  
**So that** I can make an informed purchase decision  

**Acceptance Criteria:**
- [ ] Paywall appears after free lesson completion (cannot access Lesson 2 without subscribing)
- [ ] Paywall modal shows:
  - What's included: 75 total lessons, both tracks, all future content
  - Pricing: $50/month or $250/year (highlight annual savings: "Save 58%")
  - Social proof: "Join 1,247 engineers building real skills"
  - Risk mitigation: "30-day money-back guarantee"
- [ ] CTA buttons: "Subscribe Monthly ($50)" and "Subscribe Annually ($250)" (annual highlighted as recommended)
- [ ] Can dismiss modal and return later (not a hard gate, just a prominent prompt)
- [ ] Modal reappears when attempting to access any lesson beyond the free one

**Edge Cases:**
- User clicks outside modal → modal closes, can browse curriculum (but not access lessons)
- User has expired trial/payment failed → show reactivation flow
- Promotion code available → discount applied automatically, pricing updated in real-time

---

#### Story 2.2: Subscribe via Stripe
**As a** user ready to pay  
**I want to** securely enter payment details and start subscription  
**So that** I can immediately access all lessons  

**Acceptance Criteria:**
- [ ] Stripe Checkout integration (hosted payment page)
- [ ] Accepts all major credit/debit cards (Visa, MC, Amex, Discover)
- [ ] Monthly subscription: $50/month, charged on signup, then monthly recurring
- [ ] Annual subscription: $250/year, charged upfront, renews annually
- [ ] Payment confirmation screen shows:
  - Subscription type (Monthly/Annual)
  - Next billing date
  - Receipt sent to email
  - "Start Learning" CTA → redirects to curriculum dashboard
- [ ] Payment failure handled gracefully:
  - Card declined → prompt to update payment method
  - Stripe error → fallback messaging, support email provided
- [ ] Webhook confirms payment → user role updated to "premium" in database
- [ ] Access granted within 10 seconds of successful payment

**Edge Cases:**
- Payment succeeds but webhook fails → background job retries, manual admin intervention if still fails after 3 retries
- User switches tab during payment → session persists, completes on return
- User has multiple accounts → merge accounts flow (detect duplicate email, prompt to consolidate)
- Payment method requires 3D Secure → Stripe handles SCA flow, seamless redirect back

---

#### Story 2.3: Manage Subscription
**As a** paying subscriber  
**I want to** view my subscription status, update payment method, and cancel if needed  
**So that** I maintain control over my billing  

**Acceptance Criteria:**
- [ ] Account settings page shows:
  - Current plan (Monthly/Annual)
  - Next billing date
  - Payment method (last 4 digits, card brand)
  - Billing history (downloadable receipts)
- [ ] "Update Payment Method" → Stripe hosted update flow
- [ ] "Cancel Subscription" button:
  - Opens modal: "Are you sure? You'll lose access to all lessons on [end date]"
  - Cancellation takes effect at end of billing period (no immediate revocation)
  - Confirmation email sent
  - Option to provide feedback: "Why are you leaving?"
- [ ] Downgrade option: Annual → Monthly (prorated credit applied)
- [ ] Reactivate cancelled subscription before end date → restores access

**Edge Cases:**
- Payment method expires → email notification 7 days before next charge, prompt to update
- Card declined on renewal → 3 retry attempts over 7 days, then suspend (with grace period to update)
- User cancels then immediately resubscribes → no duplicate charge, just restores access
- Subscription in dunning (failed payment) → banner on all pages prompting update

---

### Epic 3: Core Learning Experience

#### Story 3.1: Navigate Curriculum
**As a** subscriber  
**I want to** browse all available lessons organized by track and module  
**So that** I can choose what to learn next based on my goals  

**Acceptance Criteria:**
- [ ] Curriculum dashboard shows two tracks: Full-Stack, iOS
- [ ] Each track expandable to show modules (4 modules per track)
- [ ] Each module shows lessons with:
  - Lesson number & title
  - Estimated time (e.g., "45 min")
  - Completion status (not started / in progress / completed)
  - Lock icon if not yet unlocked (optional: sequential unlock model)
- [ ] Progress bar per track (X of 40 lessons completed)
- [ ] "Continue Where You Left Off" CTA at top → jumps to last lesson in progress
- [ ] Can jump to any lesson (non-linear learning allowed)
- [ ] Search/filter: "Search lessons..." input filters by keyword

**Edge Cases:**
- No lessons completed yet → show "Recommended Start: Lesson 1" in both tracks
- User switches tracks mid-module → progress persists independently
- Lesson locked (sequential model) → clicking shows "Complete previous lessons to unlock"
- Empty search results → "No lessons match 'XYZ'. Try another search."

---

#### Story 3.2: Watch Video Lesson
**As a** learner  
**I want to** watch high-quality instructional videos with playback controls  
**So that** I can learn concepts at my own pace  

**Acceptance Criteria:**
- [ ] Video hosted on Cloudflare Stream or Vimeo (DRM-protected)
- [ ] Player controls: play/pause, seek, volume, fullscreen, playback speed (0.75x, 1x, 1.25x, 1.5x, 2x)
- [ ] Auto-resume: starts at last-watched timestamp
- [ ] Progress bar synced with content chapters (if applicable)
- [ ] Video resolution adapts to bandwidth (HLS adaptive streaming)
- [ ] Captions/subtitles available (toggle on/off)
- [ ] Video loads within 2 seconds on broadband
- [ ] Watched progress tracked: lesson marked "in progress" after 10% watched, "completed" after 90%

**Edge Cases:**
- Slow connection → video buffers, quality drops to lowest resolution
- Video fails to load → error message: "Video unavailable. Check connection or contact support."
- User skips through video quickly → still counts as watched if >90% viewed cumulatively
- Fullscreen on mobile → locks to landscape orientation
- Video paused for >30 minutes → auto-pauses, saves timestamp

---

#### Story 3.3: Write & Execute Code
**As a** learner  
**I want to** write code in an interactive editor and see it run in real-time  
**So that** I can practice concepts hands-on and verify my understanding  

**Acceptance Criteria:**
- [ ] Monaco Editor (VS Code engine) embedded in lesson page
- [ ] Syntax highlighting for JavaScript, TypeScript, Swift (language auto-detected or specified)
- [ ] Auto-complete (IntelliSense) enabled
- [ ] Linting enabled (shows errors inline)
- [ ] "Run Code" button executes code in sandboxed environment
- [ ] Output displayed in console pane (below or beside editor)
- [ ] Execution completes within 500ms for typical code snippets
- [ ] Supports multi-file projects (tabs for different files)
- [ ] Code auto-saves every 10 seconds
- [ ] "Reset Code" button restores starter template

**Functional Requirements:**
- **JavaScript/TypeScript:** Web Containers (StackBlitz) for in-browser execution
- **Swift/iOS:** Cloud VM (macOS sandbox) for compilation and execution
- **Backend code (Node, databases):** Cloud VM with Docker sandboxing

**Edge Cases:**
- Code execution exceeds 5 seconds → timeout, show error: "Execution timed out. Check for infinite loops."
- Code crashes → catch error, display stack trace in console
- User writes malicious code (e.g., infinite loop, fork bomb) → sandbox limits resources, terminates after timeout
- Network required (API call) → sandbox allows outbound HTTP but rate-limited
- Code modifies files → changes persist in user session, isolated from other users

---

#### Story 3.4: See Live Preview (Full-Stack Track)
**As a** full-stack learner  
**I want to** see my web code rendered in a live preview window  
**So that** I can visually verify my UI changes in real-time  

**Acceptance Criteria:**
- [ ] Split-pane layout: Code editor (left) + Live preview (right)
- [ ] Preview updates automatically on code change (debounced 500ms)
- [ ] Preview runs in iframe (isolated sandbox)
- [ ] Supports React, Next.js, plain HTML/CSS/JS
- [ ] Console errors from preview displayed in editor console pane
- [ ] "Open in New Tab" button opens preview in separate browser window
- [ ] Responsive preview: toggle device sizes (Desktop, Tablet, Mobile)
- [ ] Preview loads within 1 second of code change

**Edge Cases:**
- Code has syntax errors → preview shows blank with console error
- Preview crashes (infinite render loop) → iframe reloads, error logged
- User resizes panes → layout persists in user preferences
- Preview requires backend API → mock API responses provided in lesson template

---

#### Story 3.5: Complete Exercises & Quizzes
**As a** learner  
**I want to** test my understanding with coding exercises and quizzes  
**So that** I can verify mastery before moving to the next lesson  

**Acceptance Criteria:**
- [ ] Each lesson includes 2-5 exercises (coding challenges or multiple-choice quizzes)
- [ ] Coding exercises provide:
  - Problem description
  - Starter code template
  - Test cases (visible and hidden)
  - "Submit" button runs tests
  - Pass/fail feedback: "3 of 5 tests passed"
- [ ] Quiz questions:
  - Multiple choice or true/false
  - Immediate feedback on selection
  - Explanation shown after answer (correct or incorrect)
- [ ] Lesson completion requires 80%+ score on exercises
- [ ] Can retry failed exercises unlimited times
- [ ] Progress saved: partially completed exercises persist

**Edge Cases:**
- User skips exercises → lesson marked "in progress" but not "completed" until exercises passed
- All exercises passed → confetti animation, "Lesson Complete!" badge, prompt to continue to next lesson
- Exercise has ambiguous answer → "Flag for Review" button allows user to report issue
- Hidden test cases fail but visible ones pass → show hint: "Edge case failing. Consider input: XYZ"

---

### Epic 4: Progress Tracking & Gamification

#### Story 4.1: View Progress Dashboard
**As a** learner  
**I want to** see my overall progress across both tracks  
**So that** I can track my learning journey and stay motivated  

**Acceptance Criteria:**
- [ ] Dashboard shows:
  - Overall completion percentage across both tracks
  - Per-track progress bars (Full-Stack: X/40 lessons, iOS: Y/35 lessons)
  - Current streak (consecutive days with lesson activity)
  - Total learning time (hours spent in lessons)
  - Badges/achievements earned
- [ ] Visual progress indicators:
  - Calendar heatmap (GitHub-style) showing daily activity
  - Skill radar chart (if assessments track sub-skills)
- [ ] Recent activity feed: "Completed Lesson 5: React State Management"
- [ ] Next milestone displayed: "3 lessons until Module 1 complete!"

**Edge Cases:**
- No activity yet → show "Start your first lesson to see progress"
- Streak broken → show "Streak ended. Start a new one today!"
- Multiple lessons in one day → all counted, heatmap shows high activity

---

#### Story 4.2: Earn Achievements & Badges
**As a** learner  
**I want to** earn badges for milestones (first lesson, module completion, streak milestones)  
**So that** I feel recognized for progress and stay motivated  

**Acceptance Criteria:**
- [ ] Badges awarded for:
  - "First Steps" → Complete first lesson
  - "Module Master" → Complete any module
  - "Full-Stack Engineer" → Complete Full-Stack track
  - "iOS Engineer" → Complete iOS track
  - "Polyglot" → Complete both tracks
  - "Week Warrior" → 7-day streak
  - "Marathon Runner" → 30-day streak
  - "Speed Demon" → Complete 5 lessons in one week
- [ ] Badge notification appears immediately on unlock (modal or toast)
- [ ] Badges displayed on profile page
- [ ] Social sharing: "Share Badge" button posts to Twitter/LinkedIn

**Edge Cases:**
- Multiple badges earned simultaneously → show all in sequence
- User doesn't care about gamification → can dismiss/hide badge notifications in settings

---

#### Story 4.3: Bookmark Lessons & Notes
**As a** learner  
**I want to** bookmark lessons and add personal notes  
**So that** I can easily return to important concepts for review  

**Acceptance Criteria:**
- [ ] "Bookmark" button on every lesson page (star icon)
- [ ] Bookmarked lessons accessible from "My Bookmarks" page
- [ ] Notes section at bottom of every lesson:
  - Rich text editor (bold, italic, bullet lists, code blocks)
  - Auto-save every 5 seconds
  - Character limit: 10,000 per lesson
- [ ] Notes searchable: "Search all my notes..." input in user dashboard
- [ ] Notes exportable: "Export All Notes" → downloads markdown file

**Edge Cases:**
- No bookmarks yet → "You haven't bookmarked any lessons yet"
- Notes exceed character limit → show warning at 90%, hard limit at 100%
- Note formatting breaks → sanitize HTML, prevent XSS

---

### Epic 5: Admin CMS (Content Management)

#### Story 5.1: Author New Lesson
**As an** admin/instructor  
**I want to** create a new lesson with video, text, code templates, and exercises  
**So that** I can expand the curriculum without developer involvement  

**Acceptance Criteria:**
- [ ] Admin CMS accessible at /admin (requires admin role)
- [ ] "Create Lesson" form includes:
  - Title (required, max 100 chars)
  - Track (dropdown: Full-Stack, iOS)
  - Module (dropdown, filtered by selected track)
  - Estimated time (minutes, required)
  - Video URL (Cloudflare Stream or Vimeo embed)
  - Written content (rich text editor, markdown support)
  - Code starter template (Monaco editor, specify language)
  - Exercises (add multiple, see Story 5.2)
- [ ] "Save Draft" button → lesson not visible to users
- [ ] "Publish" button → lesson immediately available to subscribers
- [ ] Preview mode: "Preview as Student" shows lesson as users see it

**Edge Cases:**
- Required fields missing → validation errors, cannot save
- Video URL invalid → show error: "Invalid video URL format"
- Lesson number conflicts → auto-suggest next available number
- Admin loses connection mid-edit → draft auto-saved every 30 seconds, recoverable

---

#### Story 5.2: Add Exercises to Lesson
**As an** admin  
**I want to** add coding exercises and quiz questions to a lesson  
**So that** learners can practice and verify understanding  

**Acceptance Criteria:**
- [ ] "Add Exercise" button in lesson editor
- [ ] Exercise types:
  - **Coding Exercise:**
    - Problem description (markdown)
    - Starter code (Monaco editor)
    - Test cases (input/output pairs)
    - Solution code (hidden from students, for grading)
  - **Quiz Question:**
    - Question text
    - Answer options (2-6 options)
    - Correct answer(s) (single or multiple select)
    - Explanation (shown after answer)
- [ ] Drag-and-drop reordering of exercises
- [ ] "Test Exercise" button runs test cases against solution code
- [ ] Pass threshold: specify required score (default 80%)

**Edge Cases:**
- Test cases don't match solution → validation error, cannot publish
- Quiz has no correct answer selected → validation error
- Exercise deleted by accident → "Undo Delete" available for 10 seconds

---

#### Story 5.3: Manage Curriculum Structure
**As an** admin  
**I want to** reorganize tracks, modules, and lesson order  
**So that** I can refine the learning path based on user feedback  

**Acceptance Criteria:**
- [ ] Curriculum management page shows hierarchical tree:
  - Tracks (Full-Stack, iOS)
  - Modules (expandable under each track)
  - Lessons (draggable within modules)
- [ ] Drag-and-drop to reorder lessons
- [ ] "Move to Module" action to relocate lessons
- [ ] Bulk actions: "Publish All Drafts in Module", "Archive Module"
- [ ] Changes take effect immediately (no deploy required)
- [ ] Audit log: track who made changes and when

**Edge Cases:**
- Lesson moved to different module → user progress retained (lesson ID unchanged)
- Module deleted with active lessons → require confirmation, prompt to move lessons first
- Conflicting simultaneous edits by multiple admins → last-write-wins, show warning

---

### Epic 6: Community & Social Features (Post-MVP)

#### Story 6.1: Discussion Forums
**As a** learner  
**I want to** ask questions and discuss lessons with other learners  
**So that** I can get help when stuck and deepen understanding  

**Acceptance Criteria:**
- [ ] Each lesson has a "Discussion" tab
- [ ] Can create new thread: title + description (markdown support)
- [ ] Threaded replies (nested comments)
- [ ] Upvote/downvote threads and replies
- [ ] "Mark as Solution" for thread author
- [ ] Email notifications: replies to my threads, mentions
- [ ] Moderation: flag inappropriate content, admin can delete/lock threads

**Edge Cases:**
- No discussions yet → "Be the first to ask a question!"
- Spam detection → rate limit: max 5 posts per hour per user
- Offensive content → auto-hide if >3 flags, pending admin review

---

#### Story 6.2: Discord Integration
**As a** subscriber  
**I want to** join a Discord community of learners  
**So that** I can network, share projects, and get real-time help  

**Acceptance Criteria:**
- [ ] "Join Discord" button in user dashboard
- [ ] OAuth flow: Discord account connects to VibeEngineer account
- [ ] Subscriber role auto-assigned in Discord server
- [ ] Role removed if subscription cancelled (webhook)
- [ ] Channels: #full-stack, #ios, #general, #showcase (for project shares)

**Edge Cases:**
- Discord account already in server → skip invite, just assign role
- Subscription expires → role removed, kicked from subscriber-only channels
- User deletes Discord account → graceful disconnect, no errors

---

## 4. Functional Requirements

### 4.1 Curriculum Management

#### Lesson Structure
- **Lesson Metadata:**
  - Unique ID (UUID)
  - Title (max 100 chars)
  - Track ID (Full-Stack or iOS)
  - Module ID (Module 1-4)
  - Sequence number (order within module)
  - Estimated duration (minutes, displayed to users)
  - Learning objectives (bullet list, 3-5 items)
  - Prerequisites (lesson IDs required before access, optional)
  - Tags (searchable keywords, e.g., "React", "State Management")
  
- **Content Components:**
  - **Video:** URL (Cloudflare Stream or Vimeo), duration, captions file (WebVTT)
  - **Written Content:** Markdown or rich HTML (sanitized to prevent XSS)
  - **Code Templates:** Starter code (multi-file support), language specification
  - **Live Preview Config:** For full-stack lessons, specify preview type (static HTML, React, Next.js)
  - **Exercises:** Array of exercise objects (see Exercise Structure below)
  - **Resources:** External links, documentation references, suggested readings

#### Module Structure
- **Module Metadata:**
  - Module ID (e.g., `fs-module-1`, `ios-module-2`)
  - Title (e.g., "Foundations", "Web Engineering")
  - Track ID
  - Description (2-3 sentences)
  - Sequence number (order within track)
  - Estimated total time (sum of lesson durations)
  
#### Track Structure
- **Track Metadata:**
  - Track ID (`full-stack`, `ios`)
  - Title ("Full-Stack Development", "iOS Development")
  - Total lessons count
  - Total duration (hours)
  - Prerequisites (e.g., "Basic JavaScript knowledge")
  - Learning outcomes (bullet list)

#### Exercise Structure
- **Coding Exercise:**
  - Problem statement (markdown)
  - Starter code (string, language-specific)
  - Test cases (array of input/expected output pairs)
  - Hidden test cases (not shown to user, for edge case validation)
  - Hints (array of progressive hints, unlockable)
  - Solution code (admin-only, not exposed to frontend)
  - Pass threshold (default 80%, all visible + hidden tests must pass)
  
- **Quiz Question:**
  - Question text
  - Question type (single-select, multi-select, true/false)
  - Options (array of answer strings, 2-6 items)
  - Correct answer index(es)
  - Explanation (shown after submission)

#### Access Control
- **Free Tier:**
  - Access to one designated "preview lesson" per track (2 lessons total)
  - Can view lesson metadata (titles, durations) for all lessons
  - Cannot play videos or execute code beyond free lessons
  
- **Premium Tier:**
  - Access to all lessons in both tracks
  - No lesson restrictions
  - Can download code templates and resources
  
- **Sequential Unlock (Optional, Post-MVP):**
  - Lessons unlock only after completing prerequisite lessons
  - Admin configurable per lesson (can force sequential or allow open access)

---

### 4.2 Interactive Code Editor

#### Core Functionality
- **Editor Engine:** Monaco Editor (VS Code web engine)
- **Supported Languages:**
  - JavaScript (ES6+)
  - TypeScript
  - Swift (iOS track)
  - HTML/CSS (for full-stack web lessons)
  - JSON, Markdown (for config files, docs)
  
- **Editor Features:**
  - Syntax highlighting (language-specific themes)
  - IntelliSense (auto-complete, parameter hints)
  - Real-time linting (ESLint for JS/TS, SwiftLint for Swift)
  - Error squiggles (inline error indicators)
  - Multi-file support (tabbed editor for complex projects)
  - Find/replace (Cmd+F / Ctrl+F)
  - Code formatting (Prettier for JS/TS, SwiftFormat for Swift)
  - Keyboard shortcuts (VS Code compatible)
  
#### Code Execution

**JavaScript/TypeScript (Full-Stack Track):**
- **Execution Environment:** Web Containers (StackBlitz) or browser-based Node.js sandbox
- **Capabilities:**
  - Run Node.js code in-browser (no server required for simple scripts)
  - Support npm packages (limited to safe, pre-approved packages)
  - File system access (virtual, sandboxed FS)
  - Terminal output displayed in console pane
  
**Swift (iOS Track):**
- **Execution Environment:** Cloud VM (macOS server with Xcode)
- **Capabilities:**
  - Compile Swift code using `swiftc`
  - Run SwiftUI previews (rendered as image or interactive simulator)
  - Execute code and return stdout/stderr
  - Sandbox limits: 5-second execution timeout, 512MB memory limit, no network access by default
  
**Backend/Database Code:**
- **Execution Environment:** Docker containers on cloud VMs
- **Capabilities:**
  - Spin up ephemeral containers per user session
  - Support for Node.js backend, databases (Postgres, Redis)
  - Network isolation (no external internet access unless whitelisted)
  - Auto-terminate after 30 minutes of inactivity
  
#### Execution Controls
- **"Run Code" Button:**
  - Sends code to execution service (API endpoint)
  - Displays loading spinner during execution
  - Returns output (stdout, stderr, errors) within 500ms (target latency)
  
- **"Stop Execution" Button:**
  - Terminates running code (kills process)
  - Available if execution exceeds 2 seconds
  
- **"Reset Code" Button:**
  - Restores starter template (confirmation modal: "Discard changes?")
  - Clears console output
  
#### Code Persistence
- **Auto-save:**
  - Code saved to database every 10 seconds (debounced on typing)
  - Saves per user, per lesson (not shared across users)
  - Unlimited save history (user can view/restore previous versions via "History" panel)
  
- **Restore on Load:**
  - When user returns to lesson, restore last-saved code
  - If never edited, show starter template
  
#### Security & Sandboxing
- **Isolation:**
  - Each user's code runs in isolated environment (no cross-user access)
  - Code cannot access other users' data or system files
  
- **Resource Limits:**
  - CPU: Max 1 core per execution
  - Memory: 512MB limit
  - Disk: 100MB virtual FS per user session
  - Execution time: 5-second timeout (configurable per lesson if needed)
  
- **Malicious Code Prevention:**
  - Detect infinite loops (timeout enforcement)
  - Prevent fork bombs (process count limit)
  - Block unauthorized network requests (whitelist-only external APIs)
  - Sanitize user input/output (prevent XSS in console logs)

---

### 4.3 Video Player

#### Core Functionality
- **Video Hosting:** Cloudflare Stream (primary) or Vimeo (fallback)
- **Player Features:**
  - Play/pause toggle
  - Seek bar (scrubbing timeline)
  - Volume control + mute
  - Fullscreen toggle
  - Playback speed control (0.75x, 1x, 1.25x, 1.5x, 2x)
  - Picture-in-Picture (PiP) mode
  - Captions/subtitles toggle (if available)
  
#### Adaptive Streaming
- **HLS (HTTP Live Streaming):**
  - Automatically adjusts video quality based on bandwidth
  - Resolutions: 1080p, 720p, 480p, 360p
  - Starts at medium quality, adapts within 5 seconds
  
- **Bandwidth Detection:**
  - Monitor playback buffer health
  - Downgrade quality if buffering detected
  - Upgrade quality when bandwidth improves
  
#### Progress Tracking
- **Timestamp Persistence:**
  - Save current playback timestamp every 5 seconds
  - Resume from last position when user returns to lesson
  - Store per user, per lesson
  
- **Completion Detection:**
  - Mark video as "watched" when >90% viewed (cumulative, not contiguous)
  - Allow skipping ahead (no forced sequential watching)
  - Track total watch time (analytics metric)
  
#### DRM & Content Protection
- **DRM Requirements:**
  - Prevent video downloads (enforce streaming-only access)
  - Cloudflare Stream: Built-in signed URLs (token-based access control)
  - Vimeo: Domain-level restrictions, Vimeo privacy settings
  
- **Access Control:**
  - Generate short-lived signed URLs (expires in 1 hour)
  - Verify user subscription status before serving video URL
  - Revoke access immediately upon subscription cancellation
  
#### Performance
- **Load Time:**
  - Video player initializes within 2 seconds
  - First frame visible within 3 seconds (on broadband)
  
- **Buffering:**
  - Pre-buffer 10 seconds ahead of playback position
  - Show buffering spinner only if buffer depleted
  
#### Error Handling
- **Video Load Failure:**
  - Retry loading video URL (3 attempts)
  - If all attempts fail, show error message:
    - "Video failed to load. Check your internet connection."
    - "If issue persists, contact support with lesson ID: [XYZ]"
  - Log error to monitoring system (PostHog, Sentry)
  
- **Playback Issues:**
  - Stuttering/buffering → suggest lowering playback speed or quality
  - Audio/video desync → show "Reload Video" button
  
#### Accessibility
- **Captions:**
  - WebVTT format captions for all videos
  - Toggle on/off via player controls
  - Multiple languages (English required, others optional for MVP)
  
- **Keyboard Controls:**
  - Spacebar: play/pause
  - Left/right arrow: seek backward/forward 5 seconds
  - Up/down arrow: volume up/down
  - F: fullscreen toggle
  - M: mute toggle

---

### 4.4 Progress Tracking

#### User Progress Model
- **Data Structure (per user):**
  ```json
  {
    "userId": "uuid",
    "trackProgress": {
      "full-stack": {
        "lessonsCompleted": 15,
        "totalLessons": 40,
        "percentComplete": 37.5,
        "currentLessonId": "fs-lesson-16",
        "modulesCompleted": [1],
        "totalTimeSpent": 1320 // minutes
      },
      "ios": {
        "lessonsCompleted": 0,
        "totalLessons": 35,
        "percentComplete": 0,
        "currentLessonId": null,
        "modulesCompleted": [],
        "totalTimeSpent": 0
      }
    },
    "lessonProgress": [
      {
        "lessonId": "fs-lesson-1",
        "status": "completed",
        "videoProgress": 100,
        "lastVideoTimestamp": 2847, // seconds
        "exercisesCompleted": 5,
        "totalExercises": 5,
        "exerciseScore": 100,
        "codeSnapshots": ["snapshot-uuid-1", "snapshot-uuid-2"],
        "completedAt": "2026-01-15T10:30:00Z",
        "timeSpent": 55 // minutes
      }
    ],
    "streakData": {
      "currentStreak": 7,
      "longestStreak": 14,
      "lastActivityDate": "2026-02-28"
    },
    "bookmarks": ["fs-lesson-5", "ios-lesson-10"],
    "notes": [
      {
        "lessonId": "fs-lesson-3",
        "content": "Remember: useState triggers re-render!",
        "createdAt": "2026-01-10T14:20:00Z"
      }
    ]
  }
  ```

#### Completion Criteria

**Lesson Completion:**
- Video watched ≥90% (cumulative watch time)
- All exercises passed (≥80% score on each)
- Status updated to "completed" when both criteria met
- Completion timestamp recorded

**Module Completion:**
- All lessons in module marked "completed"
- Badge awarded
- User notified via toast notification

**Track Completion:**
- All modules in track completed
- Certificate generated (PDF with user name, track name, completion date)
- Badge awarded
- Prompt to share on LinkedIn/Twitter

#### Activity Tracking

**Session Tracking:**
- Record when user starts lesson (lesson page load)
- Track active time (not just page open, detect actual interaction)
- Idle detection: >5 minutes no interaction = session paused
- Session end: user leaves lesson page or closes browser

**Streak Calculation:**
- Streak increments if user completes ≥1 activity on consecutive days
- Activity defined as: completing a lesson, passing an exercise, or watching ≥10 min of video
- Streak resets if >24 hours pass with no activity
- Timezone-aware (user's local timezone, not server time)

#### Analytics Events

Track the following events for PostHog:
- `lesson_started`: user opens lesson page
- `video_played`: user plays video
- `video_completed`: video watch time ≥90%
- `code_executed`: user runs code
- `exercise_submitted`: user submits exercise answer
- `exercise_passed`: exercise score ≥80%
- `lesson_completed`: all completion criteria met
- `module_completed`: all lessons in module completed
- `track_completed`: all modules in track completed
- `subscription_started`: user completes payment
- `subscription_cancelled`: user cancels subscription

Each event includes:
- `userId`
- `lessonId` (if applicable)
- `trackId` (if applicable)
- Timestamp
- Session ID

---

### 4.5 Authentication & User Management

#### Authentication Methods

**Email/Password:**
- Supabase Auth handles authentication flow
- Password requirements:
  - Minimum 8 characters
  - Must include: 1 uppercase, 1 lowercase, 1 number
  - Special characters recommended but not required
- Password reset flow:
  - "Forgot Password" link on login page
  - Email sent with reset link (expires in 1 hour)
  - User sets new password, redirected to login

**OAuth Providers:**
- Google (primary)
- GitHub (developer-focused audience)
- OAuth flow:
  - User clicks "Continue with Google/GitHub"
  - Redirected to provider for authorization
  - On success, account created/linked in Supabase
  - User redirected back to VibeEngineer dashboard

**Email Verification:**
- Verification email sent immediately on signup
- Contains magic link (token-based, expires in 24 hours)
- Account status: `unverified` until email confirmed
- Free lesson access: allowed before verification
- Payment/upgrade: requires verified email

#### User Roles

**Roles:**
- `free`: Default role on signup, access to 1 free lesson per track
- `premium`: Paying subscriber, access to all content
- `admin`: Platform administrator, access to CMS and admin tools
- `instructor`: Content creator, access to lesson authoring (subset of admin)

**Role Assignment:**
- `free` → `premium`: Triggered by successful Stripe payment webhook
- `premium` → `free`: Triggered by subscription cancellation (end of billing period)
- Manual role assignment: Admin panel for support edge cases

#### User Profile

**Profile Fields:**
- Email (required, unique, verified)
- Full name (optional, used for certificates)
- Username (optional, public display name for forums)
- Avatar (optional, Gravatar integration or upload)
- Timezone (auto-detected, used for streak calculations)
- Preferred track (Full-Stack or iOS, affects dashboard recommendations)
- Learning goal (optional free text, used for personalization)

**Profile Management:**
- Accessible via "Account Settings" page
- Can update all fields except email (requires re-verification if changed)
- "Delete Account" option:
  - Confirmation modal: "Are you sure? This cannot be undone."
  - Immediately cancels subscription
  - Deletes user data within 30 days (GDPR compliance)
  - Option to export data before deletion (JSON download)

#### Session Management

**Session Duration:**
- Session cookie expires after 7 days (configurable)
- "Remember Me" option extends to 30 days
- Inactive session timeout: 24 hours

**Multi-Device Support:**
- User can be logged in on multiple devices
- Progress syncs across devices in real-time (Supabase Realtime)
- "Active Sessions" page shows all devices, option to "Log Out All Devices"

**Security:**
- HTTPS enforced (all traffic encrypted)
- CSRF protection (Supabase built-in)
- Rate limiting on login attempts (5 failed attempts → 15-minute lockout)
- Suspicious activity detection (login from new country → email notification)

---

### 4.6 Paywall & Subscription Management

#### Paywall Logic

**Trigger Points:**
- After completing free lesson, "Continue to Lesson 2" button shows paywall modal
- Clicking any locked lesson in curriculum shows paywall
- Paywall modal contents:
  - Headline: "Unlock All 75 Lessons"
  - Features list: Both tracks, all future content, community access
  - Pricing: $50/month or $250/year ("Save 58%")
  - Social proof: "Join 1,247 engineers mastering software engineering"
  - CTA buttons: "Subscribe Monthly" and "Subscribe Annually" (annual highlighted)

**Bypass Conditions:**
- User already subscribed → no paywall, full access
- Admin/instructor role → full access without subscription

**Non-Intrusive Design:**
- Paywall modal can be dismissed (X button)
- Doesn't block browsing curriculum (can view lesson titles/descriptions)
- Reappears when attempting to access locked content
- No aggressive pop-ups or countdown timers

#### Stripe Integration

**Subscription Products:**
- **Monthly Plan:**
  - Price: $50/month
  - Stripe Price ID: `price_monthly_50`
  - Recurring: Monthly billing cycle
  - Trial: None (no free trial, 1 free lesson serves as trial)
  
- **Annual Plan:**
  - Price: $250/year
  - Stripe Price ID: `price_annual_250`
  - Recurring: Yearly billing cycle
  - Trial: None

**Checkout Flow:**
1. User clicks "Subscribe Monthly" or "Subscribe Annually"
2. Redirected to Stripe Checkout (hosted payment page)
3. User enters payment details (Stripe handles PCI compliance)
4. On successful payment:
   - Stripe webhook fires: `checkout.session.completed`
   - Backend verifies webhook signature
   - User role updated: `free` → `premium`
   - Subscription ID stored in user record
   - Confirmation email sent
   - User redirected back to VibeEngineer with success message
5. If payment fails:
   - User shown error on Stripe Checkout page
   - Option to retry with different card
   - No account changes made

**Webhooks (Stripe → VibeEngineer):**
- `checkout.session.completed`: New subscription created → grant access
- `invoice.payment_succeeded`: Renewal payment successful → maintain access
- `invoice.payment_failed`: Payment failed → send dunning email, retry
- `customer.subscription.deleted`: Subscription cancelled → revoke access at period end

**Dunning (Failed Payments):**
- Stripe retries failed payments automatically (3 attempts over 7 days)
- After 1st failure: Email user "Payment failed, please update card"
- After 2nd failure: In-app banner "Subscription at risk, update payment"
- After 3rd failure: Subscription cancelled, access revoked at period end
- Grace period: User retains access during retry period

#### Subscription Management

**User-Accessible Actions:**
- **View Subscription:**
  - Current plan (Monthly/Annual)
  - Next billing date
  - Payment method (last 4 digits)
  - Billing history (list of invoices, downloadable PDFs)
  
- **Update Payment Method:**
  - Opens Stripe Customer Portal (hosted page)
  - User can add/remove cards, update billing info
  - Changes saved to Stripe, synced to VibeEngineer
  
- **Cancel Subscription:**
  - Button in Account Settings: "Cancel Subscription"
  - Opens confirmation modal:
    - "Are you sure? Access ends on [date]"
    - Optional feedback: "Why are you leaving?" (free text)
  - Cancellation takes effect at end of current billing period (not immediate)
  - User retains access until period end
  - Can reactivate anytime before period end
  
- **Reactivate Subscription:**
  - If cancelled but still within billing period: "Reactivate Subscription" button
  - Restores auto-renewal, no additional charge
  
- **Upgrade/Downgrade:**
  - Monthly → Annual: Prorated credit applied, immediate switch
  - Annual → Monthly: Takes effect at end of annual period (no refund)

#### Pricing Promotions (Future)

**Coupon Codes:**
- Admin can create discount codes in Stripe Dashboard
- Codes applied at checkout (e.g., "LAUNCH50" for 50% off first month)
- Single-use or multi-use coupons
- Expiration dates configurable

**Trials (Future Consideration):**
- 7-day free trial option (if data shows free lesson isn't converting)
- Requires credit card upfront, auto-charges after trial
- User can cancel during trial, no charge

---

### 4.7 Admin CMS (Content Management System)

#### Access Control
- Admin CMS accessible at `/admin` route
- Requires `admin` or `instructor` role
- Unauthorized users redirected to main app

#### Lesson Authoring

**Create/Edit Lesson Form:**
- **Basic Info Tab:**
  - Title (text input, max 100 chars)
  - Track (dropdown: Full-Stack, iOS)
  - Module (dropdown, filtered by track)
  - Sequence number (auto-suggested, can override)
  - Estimated duration (number input, minutes)
  - Learning objectives (bullet list, rich text editor)
  - Tags (multi-select, searchable, e.g., "React", "State", "Hooks")
  
- **Content Tab:**
  - Video URL (text input, validates Cloudflare Stream or Vimeo format)
  - Captions file upload (WebVTT format)
  - Written content (rich text editor: headings, bold, italic, links, code blocks, images)
  - Resources (list of external links with titles)
  
- **Code Tab:**
  - Language selector (JavaScript, TypeScript, Swift, HTML/CSS)
  - Starter code (Monaco editor)
  - Multi-file support: "Add File" button creates new tab
  - File tree view (for organizing multiple files)
  
- **Exercises Tab:**
  - "Add Exercise" button
  - Exercise type selector: Coding Challenge or Quiz
  - **Coding Challenge:**
    - Problem statement (markdown editor)
    - Starter code (Monaco editor)
    - Test cases (input/output pairs, add/remove dynamically)
    - Hidden test cases (for edge case validation)
    - Hints (progressive hints, expandable array)
    - Solution code (Monaco editor, admin-only)
  - **Quiz:**
    - Question text (rich text)
    - Question type (radio: Single-select, Multi-select, True/False)
    - Answer options (dynamic list, add/remove)
    - Correct answer selection (checkbox for multi-select, radio for single)
    - Explanation (shown after answer)
  - Drag-and-drop reordering of exercises
  
- **Preview Tab:**
  - "Preview as Student" button opens lesson in new tab
  - Renders exactly as subscribers see it
  - Cannot edit in preview mode

**Actions:**
- **Save Draft:** Saves lesson, not visible to users
- **Publish:** Makes lesson immediately available to subscribers
- **Unpublish:** Hides lesson from users (but retains in database)
- **Delete:** Soft delete (can be restored from admin panel)

#### Curriculum Management

**Curriculum Dashboard:**
- Hierarchical view: Tracks → Modules → Lessons
- Expandable/collapsible tree structure
- Drag-and-drop reordering:
  - Reorder modules within track
  - Reorder lessons within module
  - Move lesson to different module
- Bulk actions:
  - Select multiple lessons
  - Publish/unpublish selected
  - Change module for selected
  - Export selected (JSON)

**Module Management:**
- "Add Module" button creates new module
- Module form:
  - Title
  - Track
  - Sequence number
  - Description
- Edit/delete modules
- Deleting module requires moving or deleting all lessons first

**Track Management:**
- Tracks are hardcoded (Full-Stack, iOS) for MVP
- Admin can edit track metadata:
  - Title
  - Description
  - Prerequisites
  - Learning outcomes
- Cannot delete tracks (only unpublish all lessons)

#### Analytics Dashboard (Admin View)

**Lesson-Level Metrics:**
- Lesson title + ID
- Total views (unique users)
- Completion rate (%)
- Average completion time
- Average exercise score
- Video drop-off rate (% who stop watching at each timestamp)
- User ratings (if rating feature added)

**Track-Level Metrics:**
- Total enrolled users
- Completion rate per module
- Average time to complete track
- Most/least popular lessons

**User Metrics:**
- Total signups (free + paid)
- Free → Paid conversion rate
- Active users (daily, weekly, monthly)
- Churn rate
- Revenue (MRR, ARR)

#### Content Import/Export

**Export:**
- "Export Curriculum" button downloads JSON file
- Contains all lessons, modules, exercises (excluding video files)
- Used for backups, version control

**Import:**
- "Import Curriculum" accepts JSON file
- Validates schema before importing
- Option to merge or overwrite existing content
- Shows preview of changes before confirming

---

### 4.8 SEO & Marketing Pages

#### Landing Page (`/`)

**Content Sections:**
- **Hero:**
  - Headline: "From Vibe Coder to Software Engineer"
  - Subheadline: "Master system design, architecture, and engineering fundamentals through project-based learning"
  - CTA: "Start Free Lesson" (large button)
  - Video demo (30-second explainer)
  
- **Problem/Solution:**
  - "Can you build, but struggle with system design interviews?"
  - "Bootcamps teach frameworks. We teach engineering."
  
- **Curriculum Overview:**
  - Two tracks: Full-Stack, iOS
  - Module breakdown (visual timeline)
  - "75 lessons, 150+ hours of content"
  
- **How It Works:**
  - Step 1: Try free lesson
  - Step 2: Subscribe ($50/mo or $250/yr)
  - Step 3: Master engineering fundamentals
  - Step 4: Land senior role
  
- **Social Proof:**
  - Testimonials (video or text)
  - Stats: "1,247 engineers learning"
  - Logos (if partnered with bootcamps or companies)
  
- **Pricing:**
  - Side-by-side comparison: Monthly vs Annual
  - Highlight annual savings
  - "30-day money-back guarantee"
  
- **FAQ:**
  - "Who is this for?"
  - "Do I need prior experience?"
  - "What makes this different from bootcamps?"
  - "Can I learn at my own pace?"
  
- **Final CTA:**
  - "Ready to level up? Start your free lesson"

**SEO Optimization:**
- Meta title: "VibeEngineer | From Vibe Coder to Software Engineer"
- Meta description: "Master system design, architecture, and engineering fundamentals. Interactive curriculum for full-stack & iOS. Start free."
- Open Graph tags (for social sharing)
- Structured data (JSON-LD for courses)
- Image optimization (WebP format, lazy loading)
- Page load time <2 seconds

#### Pricing Page (`/pricing`)

**Content:**
- Comparison table: Free vs Monthly vs Annual
- Feature checklist (both tracks, all lessons, community, certificates)
- FAQ: "Can I cancel anytime?", "Do you offer refunds?", "Can I switch plans?"
- CTA: "Start Free Lesson" or "Subscribe Now"

#### About Page (`/about`)

**Content:**
- Mission statement
- Team bios (if applicable)
- "Why we built VibeEngineer"
- Contact info

#### Blog (`/blog`)

**Purpose:**
- SEO content marketing
- Target keywords: "vibe coder", "software engineering fundamentals", "system design tutorial"
- Post topics:
  - "What is a Vibe Coder?"
  - "How to Learn System Design"
  - "Full-Stack vs iOS: Which to Learn First?"
  - Engineering tutorials (funnels to platform)

**Features:**
- Markdown-based blog posts (stored in CMS or repo)
- Author attribution
- Tags/categories
- Social sharing buttons
- Related posts recommendations

---

### 4.9 Community Features (Post-MVP)

#### Discussion Forums

**Thread Structure:**
- Thread belongs to a lesson (lesson-specific discussions)
- Thread metadata:
  - Title
  - Author (user ID, display name, avatar)
  - Created timestamp
  - Tags (e.g., "bug", "question", "feedback")
  - Upvote count
  - Reply count
  - "Solved" status (author can mark)

**Reply Structure:**
- Nested replies (threaded conversations)
- Reply metadata:
  - Author
  - Timestamp
  - Upvote count
  - "Solution" badge (if marked by thread author)

**Actions:**
- Create thread
- Reply to thread
- Upvote/downvote (once per user per post)
- Mark reply as solution (thread author only)
- Edit own posts (within 15 minutes)
- Delete own posts
- Flag for moderation (spam, offensive content)

**Moderation:**
- Admins can delete/lock threads
- Flagged posts auto-hidden after 3 flags, reviewed by admin
- Rate limiting: 5 posts per hour per user (prevent spam)

#### Discord Integration

**Features:**
- OAuth connection: Link Discord account to VibeEngineer account
- Auto-assign "Subscriber" role in Discord server
- Role removed if subscription cancelled (webhook)
- Channels: #full-stack, #ios, #general, #showcase

**Sync Logic:**
- User clicks "Join Discord" in VibeEngineer
- OAuth flow: authorize Discord
- Backend API calls Discord to:
  - Add user to server
  - Assign "Subscriber" role
- If subscription cancelled:
  - Webhook fires
  - Backend removes "Subscriber" role
  - User kicked from subscriber-only channels

---

## 5. Technical Requirements

### 5.1 Technology Stack

**Frontend:**
- **Framework:** Next.js 15 (React 18+)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 4.x
- **UI Components:** Radix UI (headless components) + custom styling
- **Code Editor:** Monaco Editor (VS Code engine)
- **Video Player:** Custom wrapper around Cloudflare Stream or Vimeo player API
- **State Management:** Zustand (lightweight, simple state)
- **Data Fetching:** React Query (caching, refetching)
- **Forms:** React Hook Form + Zod (validation)

**Backend:**
- **Database:** Supabase (Postgres)
- **Authentication:** Supabase Auth
- **File Storage:** Supabase Storage (user avatars, lesson resources)
- **API:** Next.js API routes (serverless functions)
- **Payments:** Stripe (subscriptions, webhooks)
- **Real-time:** Supabase Realtime (progress sync across devices)

**Code Execution:**
- **JavaScript/TypeScript:** Web Containers (StackBlitz) or CodeSandbox Sandpack
- **Swift/iOS:** Cloud VM (macOS server) with Docker sandboxing
- **Backend Code:** Docker containers on AWS/GCP VMs

**Infrastructure:**
- **Hosting:** Vercel (frontend + API routes)
- **CDN:** Cloudflare (static assets, video streaming)
- **Video Hosting:** Cloudflare Stream (primary) or Vimeo (fallback)
- **Monitoring:** Sentry (error tracking), PostHog (analytics)
- **CI/CD:** GitHub Actions (automated testing, deployment)

---

### 5.2 Code Execution Environment

#### Web Containers (JavaScript/TypeScript)

**Technology:** StackBlitz Web Containers or CodeSandbox Sandpack

**Capabilities:**
- In-browser Node.js runtime (no server required)
- Virtual file system (in-memory)
- npm package support (limited to safe, pre-approved packages)
- Terminal output displayed in UI

**Limitations:**
- No native modules (e.g., `fs`, `child_process` limited)
- No external network requests (unless whitelisted)
- Memory limit: 512MB
- Execution timeout: 5 seconds

**Use Cases:**
- Frontend JavaScript/TypeScript lessons
- React component exercises
- Algorithm challenges (no I/O beyond console)

---

#### Cloud VMs (Swift, Backend Code)

**Technology:** AWS EC2 or GCP Compute Engine (macOS VMs for Swift)

**Architecture:**
- User submits code via API
- Backend queues job (Redis queue)
- Worker pulls job, spins up Docker container
- Code executes in isolated container
- Output returned to API, displayed in UI
- Container terminated after execution

**Security:**
- **Isolation:** Each user's code in separate container
- **Resource limits:**
  - CPU: 1 core
  - Memory: 512MB
  - Disk: 100MB
  - Network: Blocked by default (whitelist required)
- **Timeout:** 5 seconds (configurable per lesson)
- **Sandboxing:** Docker seccomp profiles, AppArmor/SELinux

**Scaling:**
- Auto-scale worker pool based on queue length
- Container reuse for same user session (cache dependencies)
- Cold start time: <2 seconds (pre-warmed containers)

---

### 5.3 Database Schema (Supabase/Postgres)

**Key Tables:**

```sql
-- Users (managed by Supabase Auth, extended here)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT DEFAULT 'free', -- 'free', 'premium', 'admin', 'instructor'
  timezone TEXT DEFAULT 'UTC',
  preferred_track TEXT, -- 'full-stack', 'ios'
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT, -- 'active', 'cancelled', 'past_due'
  subscription_end_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tracks
CREATE TABLE tracks (
  id TEXT PRIMARY KEY, -- 'full-stack', 'ios'
  title TEXT NOT NULL,
  description TEXT,
  prerequisites TEXT,
  total_lessons INT,
  total_duration INT, -- minutes
  sequence INT
);

-- Modules
CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id TEXT REFERENCES tracks(id),
  title TEXT NOT NULL,
  description TEXT,
  sequence INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Lessons
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES modules(id),
  track_id TEXT REFERENCES tracks(id),
  title TEXT NOT NULL,
  sequence INT,
  estimated_duration INT, -- minutes
  video_url TEXT,
  captions_url TEXT,
  content JSONB, -- rich text content
  code_template JSONB, -- {language, files: [{name, content}]}
  exercises JSONB, -- array of exercise objects
  resources JSONB, -- array of {title, url}
  tags TEXT[],
  is_free BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'draft', -- 'draft', 'published', 'archived'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User Progress
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  lesson_id UUID REFERENCES lessons(id),
  status TEXT DEFAULT 'not_started', -- 'not_started', 'in_progress', 'completed'
  video_progress INT DEFAULT 0, -- percentage watched
  last_video_timestamp INT, -- seconds
  exercises_completed INT DEFAULT 0,
  total_exercises INT,
  exercise_score INT, -- percentage
  code_snapshots JSONB, -- array of saved code states
  time_spent INT DEFAULT 0, -- minutes
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- Bookmarks
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  lesson_id UUID REFERENCES lessons(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- Notes
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  lesson_id UUID REFERENCES lessons(id),
  content TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Activity Log (for streak calculations, analytics)
CREATE TABLE activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  event_type TEXT, -- 'lesson_started', 'video_played', 'exercise_passed', etc.
  lesson_id UUID REFERENCES lessons(id),
  metadata JSONB, -- event-specific data
  created_at TIMESTAMP DEFAULT NOW()
);

-- Discussion Threads (Post-MVP)
CREATE TABLE discussion_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES lessons(id),
  author_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  content TEXT,
  upvotes INT DEFAULT 0,
  is_solved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Discussion Replies (Post-MVP)
CREATE TABLE discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID REFERENCES discussion_threads(id),
  author_id UUID REFERENCES users(id),
  content TEXT,
  upvotes INT DEFAULT 0,
  is_solution BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

### 5.4 API Endpoints (Next.js API Routes)

**Authentication:**
- `POST /api/auth/signup` - Create account (Supabase Auth)
- `POST /api/auth/login` - Login (Supabase Auth)
- `POST /api/auth/logout` - Logout
- `POST /api/auth/reset-password` - Send password reset email

**User:**
- `GET /api/user/profile` - Get current user profile
- `PATCH /api/user/profile` - Update profile
- `DELETE /api/user/account` - Delete account
- `GET /api/user/progress` - Get progress summary (all tracks)
- `GET /api/user/progress/:lessonId` - Get progress for specific lesson

**Curriculum:**
- `GET /api/tracks` - List all tracks
- `GET /api/tracks/:trackId/modules` - List modules in track
- `GET /api/modules/:moduleId/lessons` - List lessons in module
- `GET /api/lessons/:lessonId` - Get lesson details (check access control)

**Progress:**
- `POST /api/progress/:lessonId/video` - Update video progress (timestamp, percentage)
- `POST /api/progress/:lessonId/exercise` - Submit exercise answer, get grading result
- `POST /api/progress/:lessonId/complete` - Mark lesson completed

**Bookmarks & Notes:**
- `POST /api/bookmarks/:lessonId` - Add bookmark
- `DELETE /api/bookmarks/:lessonId` - Remove bookmark
- `GET /api/bookmarks` - List all bookmarks
- `GET /api/notes/:lessonId` - Get notes for lesson
- `PUT /api/notes/:lessonId` - Update notes

**Payments (Stripe):**
- `POST /api/stripe/checkout` - Create Stripe Checkout session
- `POST /api/stripe/portal` - Create Stripe Customer Portal session
- `POST /api/stripe/webhook` - Handle Stripe webhooks

**Code Execution:**
- `POST /api/execute/web` - Execute JavaScript/TypeScript (Web Containers)
- `POST /api/execute/swift` - Execute Swift code (cloud VM)
- `POST /api/execute/backend` - Execute backend code (Docker VM)

**Admin (role-restricted):**
- `POST /api/admin/lessons` - Create lesson
- `PATCH /api/admin/lessons/:lessonId` - Update lesson
- `DELETE /api/admin/lessons/:lessonId` - Delete lesson
- `POST /api/admin/lessons/:lessonId/publish` - Publish lesson
- `GET /api/admin/analytics` - Get platform analytics

---

### 5.5 Performance Requirements

#### Page Load Times
- **Landing page:** <2 seconds (First Contentful Paint)
- **Lesson page:** <3 seconds (including video player + code editor initialization)
- **Curriculum dashboard:** <2 seconds
- **API response time:** <200ms (p95), <500ms (p99)

#### Code Execution Latency
- **Web Containers (JS/TS):** <500ms execution time
- **Cloud VMs (Swift, backend):** <2 seconds (including cold start)
- **Timeout:** 5 seconds max execution time

#### Video Streaming
- **Initial buffering:** <3 seconds (first frame visible)
- **Adaptive bitrate:** Quality adjusts within 5 seconds of bandwidth change
- **Buffering frequency:** <1 rebuffer per 10 minutes of playback (on stable connection)

#### Database Queries
- **Read queries:** <50ms (p95)
- **Write queries:** <100ms (p95)
- **Index all foreign keys, user_id, lesson_id, created_at**

#### Asset Optimization
- **Images:** WebP format, lazy loading, <200KB per image
- **JavaScript bundle:** <300KB gzipped (main bundle), code splitting for routes
- **CSS:** <50KB gzipped (Tailwind purged)
- **Fonts:** Preload critical fonts, subset to reduce size

---

### 5.6 Security Requirements

#### Authentication & Authorization
- **HTTPS enforced:** All traffic encrypted (TLS 1.2+)
- **Password hashing:** bcrypt (Supabase default, 10 rounds)
- **Session tokens:** Secure, HTTP-only cookies (not accessible via JavaScript)
- **CSRF protection:** Anti-CSRF tokens on all state-changing requests
- **Rate limiting:**
  - Login attempts: 5 per 15 minutes per IP
  - API requests: 100 per minute per user
  - Code execution: 20 per minute per user

#### Content Protection
- **Video DRM:**
  - Cloudflare Stream signed URLs (1-hour expiration)
  - Domain restrictions (only VibeEngineer domain can embed)
  - Disable right-click download (client-side only, not foolproof)
- **Code execution sandboxing:**
  - Isolated containers per user
  - No network access by default
  - Resource limits enforced (CPU, memory, disk)
  - Timeout enforcement (5 seconds)

#### Data Privacy
- **GDPR compliance:**
  - Privacy policy (clear data usage)
  - Cookie consent banner (EU users)
  - Data export: Users can download their data (JSON)
  - Right to deletion: "Delete Account" permanently removes data within 30 days
- **PCI compliance:**
  - Stripe handles all payment data (no card numbers stored)
  - Webhook signature verification (prevent spoofing)

#### Input Validation
- **XSS prevention:**
  - Sanitize all user input (forum posts, notes, profile fields)
  - Use DOMPurify or similar for rich text content
  - Escape output in templates
- **SQL injection prevention:**
  - Use parameterized queries (Supabase ORM prevents SQL injection)
  - Never concatenate user input into queries
- **Code injection prevention:**
  - Sandbox code execution (no access to host filesystem)
  - Validate file uploads (max size, allowed MIME types)

#### Monitoring & Incident Response
- **Error tracking:** Sentry captures errors, alerts on critical issues
- **Audit logs:** Track sensitive actions (role changes, lesson deletions)
- **Suspicious activity alerts:**
  - Multiple failed login attempts
  - Account access from new country
  - Unusual API usage patterns
- **Incident response plan:**
  - Escalation path (dev → lead → security team)
  - Rollback procedure (revert to last stable deploy)
  - Communication plan (notify affected users if breach)

---

### 5.7 Analytics & Monitoring (PostHog)

#### Events to Track

**User Journey:**
- `page_view`: Every page load (route, referrer)
- `signup_started`: User lands on signup form
- `signup_completed`: Account created
- `login`: User logs in
- `logout`: User logs out

**Learning Activity:**
- `lesson_started`: User opens lesson page
- `video_played`: Video playback started
- `video_paused`: Video paused
- `video_completed`: Video watched ≥90%
- `code_executed`: "Run Code" button clicked
- `code_execution_success`: Code ran without errors
- `code_execution_error`: Code threw error
- `exercise_submitted`: Exercise answer submitted
- `exercise_passed`: Exercise score ≥80%
- `exercise_failed`: Exercise score <80%
- `lesson_completed`: All completion criteria met
- `module_completed`: All lessons in module completed
- `track_completed`: All modules in track completed

**Engagement:**
- `bookmark_added`: Lesson bookmarked
- `note_saved`: Note saved for lesson
- `discussion_thread_created`: New forum thread
- `discussion_reply_posted`: Reply to thread

**Subscription:**
- `paywall_viewed`: Paywall modal shown
- `checkout_started`: User clicks subscribe button
- `checkout_completed`: Payment successful
- `subscription_cancelled`: User cancels subscription
- `subscription_reactivated`: User reactivates cancelled subscription

**Event Properties (include with every event):**
- `userId` (if logged in)
- `sessionId`
- `lessonId` (if applicable)
- `trackId` (if applicable)
- `timestamp`
- `platform` (web, mobile web)
- `userRole` (free, premium, admin)

#### Funnels to Analyze
- **Signup Funnel:** Landing → Signup → Email verify → Free lesson → Complete
- **Conversion Funnel:** Free lesson complete → Paywall view → Checkout → Payment
- **Engagement Funnel:** Lesson 1 → Lesson 5 → Lesson 10 → Module complete

#### A/B Testing (Post-MVP)
- Test pricing page variations (annual vs monthly emphasis)
- Test paywall copy ("Unlock All Lessons" vs "Continue Learning")
- Test lesson format (video first vs code first)

---

## 6. Feature Prioritization

### P0: MVP Launch (8 weeks)

**Must-have features for launch:**

#### Core Platform
- ✅ User authentication (email/password, Google OAuth)
- ✅ Email verification
- ✅ User profile (basic fields: name, email, avatar)
- ✅ Role-based access control (free vs premium)

#### Curriculum & Content
- ✅ 5 lessons per track (10 total lessons)
  - Full-Stack: Lessons 1-5 (Foundations module)
  - iOS: Lessons 1-5 (Swift & iOS Foundations module)
- ✅ Lesson page layout: Video + written content + code editor
- ✅ Video player (Cloudflare Stream, basic controls)
- ✅ Interactive code editor (Monaco, JavaScript/TypeScript support only for MVP)
- ✅ Code execution (Web Containers for JS/TS, basic sandbox)
- ✅ 2-3 exercises per lesson (coding challenges or quizzes)

#### Progress Tracking
- ✅ Track video watch progress (resume from last position)
- ✅ Track exercise completion
- ✅ Mark lessons as completed (video ≥90% + exercises passed)
- ✅ Dashboard showing progress per track (lessons completed, percentage)

#### Paywall & Payments
- ✅ 1 free lesson per track (Lesson 1 in each)
- ✅ Paywall modal after free lesson completion
- ✅ Stripe Checkout integration
- ✅ Monthly subscription ($50/mo)
- ✅ Annual subscription ($250/yr)
- ✅ Webhook handling (grant/revoke access on payment events)
- ✅ Account settings: View subscription, update payment, cancel

#### SEO & Marketing
- ✅ Landing page (hero, curriculum overview, pricing, CTA)
- ✅ Pricing page
- ✅ Basic SEO (meta tags, Open Graph, structured data)

#### Infrastructure
- ✅ Next.js app deployed to Vercel
- ✅ Supabase project (database, auth)
- ✅ Cloudflare Stream (video hosting)
- ✅ PostHog (basic analytics events)
- ✅ Sentry (error tracking)

**Out of scope for MVP:**
- Swift code execution (iOS lessons use video-only for MVP)
- Admin CMS (lessons manually added to database for MVP)
- Discussion forums
- Bookmarks & notes
- Achievements & badges
- Live preview (full-stack lessons show code output in video only)
- Multi-file code editor (single-file only)

---

### P1: Post-MVP (3 months after launch)

**Expand curriculum & platform features:**

#### Content Expansion
- ✅ Full curriculum: 40 lessons full-stack, 35 lessons iOS (75 total)
- ✅ All modules completed (4 per track)
- ✅ Swift code execution (cloud VM sandbox)
- ✅ Live preview for full-stack lessons (React, Next.js)
- ✅ Multi-file code editor (tabbed interface)

#### Admin CMS
- ✅ Lesson authoring interface
- ✅ Exercise builder (coding challenges, quizzes)
- ✅ Curriculum management (drag-and-drop reordering)
- ✅ Publish/unpublish lessons
- ✅ Analytics dashboard (lesson views, completion rates)

#### User Experience Enhancements
- ✅ Bookmarks (save lessons for later)
- ✅ Notes (personal notes per lesson, searchable)
- ✅ Achievements & badges (gamification)
- ✅ Progress dashboard (streak tracking, calendar heatmap)
- ✅ GitHub OAuth (additional login option)

#### Community Features
- ✅ Discussion forums (per-lesson threads)
- ✅ Discord integration (auto-assign subscriber role)

---

### P2: Future Enhancements (6+ months)

**Advanced features for retention & expansion:**

#### Certifications
- ✅ Certificate of completion (PDF, shareable)
- ✅ LinkedIn badge integration
- ✅ Verified skill assessments (proctored final exam)

#### Live Cohorts (if demand exists)
- ✅ Cohort-based learning option (in addition to self-paced)
- ✅ Live Q&A sessions with instructors
- ✅ Cohort-specific Discord channels
- ✅ Group projects

#### Mentor Matching
- ✅ 1-on-1 mentorship (paid add-on)
- ✅ Code review service
- ✅ Career coaching

#### AI Features
- ✅ AI code assistant (suggest fixes, explain errors)
- ✅ Personalized learning paths (based on skill gaps)
- ✅ Auto-generated exercises

#### Mobile App
- ✅ iOS app (native Swift)
- ✅ Android app (React Native or native Kotlin)
- ✅ Offline mode (download lessons for offline viewing)

---

## 7. Out of Scope (Explicitly Not Included in MVP)

The following features are **explicitly excluded** from MVP to maintain focus and ship quickly:

### Live Cohorts
- **Reason:** Self-paced learning is core MVP value prop. Live cohorts require scheduling, instructor availability, and operational complexity. Revisit if user feedback demands synchronous learning.

### Mobile Apps
- **Reason:** Web-first strategy. Mobile web is fully responsive and sufficient for MVP. Native apps require separate development effort (iOS + Android). Defer until web product validated.

### AI Code Assistant
- **Reason:** Complex feature requiring AI integration, prompt engineering, and error-prone AI responses. Focus on human-created content first. Consider for P2 if users struggle with debugging.

### Multi-Language Support
- **Reason:** English-only for MVP. Translation requires content duplication, localization testing, and maintenance overhead. Expand to Spanish, Chinese, etc. only if international demand proven.

### Social Features (Beyond Forums/Discord)
- **Out of scope for MVP:**
  - User-to-user messaging
  - Project showcases (public portfolios)
  - Leaderboards (competitive rankings)
- **Reason:** Community features are engagement boosters, not core value. Forums + Discord sufficient for MVP. Add if retention data shows need.

### Advanced Progress Features
- **Out of scope for MVP:**
  - Skill radar charts
  - Personalized learning paths
  - Spaced repetition scheduling
- **Reason:** Complex to implement, requires data on user learning patterns. Start with basic progress tracking, iterate based on usage.

### Enterprise Features
- **Out of scope for MVP:**
  - Team accounts (bulk subscriptions)
  - SSO integration (SAML, LDAP)
  - Admin dashboards for team managers
- **Reason:** B2C focus for MVP. Enterprise requires sales process, contracts, support infrastructure. Only pursue if B2B demand emerges.

### Payment Features
- **Out of scope for MVP:**
  - One-time purchases (buy single track)
  - Pay-per-lesson model
  - Free trials (7-day trial)
- **Reason:** Simple subscription model reduces complexity. Free lesson serves as trial. Experiment with pricing models post-launch if conversion suffers.

### Advanced Content Types
- **Out of scope for MVP:**
  - Live coding sessions (streaming)
  - Interactive architecture diagrams (drag-and-drop design)
  - Virtual labs (full backend environments)
- **Reason:** High dev effort, limited ROI for MVP. Video + code editor sufficient to validate teaching quality.

---

## 8. Assumptions & Dependencies

### Assumptions

#### User Behavior Assumptions
1. **Target users have basic coding knowledge:** Users can write simple JavaScript or Swift, understand variables, functions, loops. Not teaching absolute beginners.
2. **Users prefer self-paced learning:** No demand for live cohorts or synchronous learning (validated via user research).
3. **Free lesson is sufficient trial:** One full lesson (45-60 min) provides enough value to demonstrate quality and convert users. No need for 7-day free trial.
4. **Annual subscriptions will be popular:** 35%+ of subscribers will choose annual over monthly (price sensitivity, commitment).
5. **Desktop-first usage:** Users primarily learn on laptops/desktops, not mobile (coding on small screens is painful). Mobile traffic <20%.
6. **Completion is aspirational, not guaranteed:** 40% track completion rate is success (similar to MOOC benchmarks). Most users won't finish, but enough will to validate quality.

#### Business Assumptions
1. **$50/month pricing is acceptable:** Comparable to competitors (Frontend Masters $39, Egghead $40, Codecademy $40). Users willing to pay for quality engineering education.
2. **SEO will drive 50%+ of traffic:** Content marketing + blog posts targeting "vibe coder", "system design", "software engineering fundamentals" will generate organic traffic. Paid ads not required for MVP.
3. **Churn <5% monthly:** High-quality content + project-based learning reduces churn. Annual subscriptions lock in users.
4. **No significant competition in "vibe coder → engineer" space:** Unique positioning, first-mover advantage. Competitors focus on frameworks (bootcamps) or theory (university).

#### Technical Assumptions
1. **Web Containers can handle JS/TS execution:** StackBlitz/Sandpack are production-ready for in-browser code execution. Performance acceptable (<500ms).
2. **Cloudflare Stream is reliable:** 99.9% uptime, DRM prevents piracy, HLS adaptive streaming works on all modern browsers.
3. **Supabase scales to 5K users:** Postgres can handle 5K users with proper indexing. No need for Redis caching or database sharding for MVP.
4. **Vercel serverless functions handle code execution API load:** 20 executions/min per user won't overload serverless quotas. If exceeded, migrate to dedicated backend service.

---

### Dependencies

#### Content Creation (Non-Dev Work)
- **Curriculum authoring is separate workstream:**
  - MVP launches with 10 lessons (5 per track)
  - Full curriculum (75 lessons) created over 6 months
  - Lesson creation: ~8 hours per lesson (script, record, edit, code exercises)
  - Total effort: 600 hours (75 lessons × 8 hours)
- **Video production:**
  - Requires video editing software (Final Cut, Premiere)
  - Teleprompter or script for instructor
  - Screen recording (OBS, ScreenFlow)
  - Audio quality (external mic, soundproofing)
- **Exercise design:**
  - Each lesson needs 2-5 exercises
  - Test cases written and validated
  - Solutions verified (no buggy starter code)

#### External Services (Pre-Launch Setup)
1. **Stripe account:**
   - Business verified (required for subscriptions)
   - Products created: Monthly ($50), Annual ($250)
   - Webhook endpoint configured (production URL)
   - Test mode validated before launch
   
2. **Supabase project:**
   - Database schema deployed (tables, indexes, RLS policies)
   - Auth providers configured (Google OAuth, GitHub)
   - Storage buckets created (avatars, resources)
   
3. **Cloudflare Stream:**
   - Account provisioned
   - Videos uploaded (10 lessons for MVP)
   - Signed URLs configured (1-hour expiration)
   - DRM enabled
   
4. **Domain & DNS:**
   - Domain purchased (e.g., vibeengineer.com)
   - DNS configured (Cloudflare or Vercel)
   - SSL certificate (auto via Vercel/Cloudflare)
   
5. **Email service (transactional emails):**
   - Supabase SMTP or SendGrid/Postmark
   - Email templates: Welcome, verification, password reset, payment confirmation

#### Third-Party Integrations
- **Monaco Editor:** npm package, MIT licensed, no API key required
- **PostHog:** Account created, project ID in env vars
- **Sentry:** Account created, DSN in env vars
- **Discord (for community):** Server created, bot configured (OAuth, role assignment)

#### Team Dependencies
- **Design (Sally):** Mockups and design system must be ready before frontend dev starts
- **Architecture (Winston):** Technical design doc (API contracts, database schema) ready before backend dev
- **Content (Instructor/Creator):** First 10 lessons scripted and recorded before platform launch

---

### Risk Mitigation

**If Stripe verification delayed:**
- Launch with "waitlist" mode (collect emails, no payment)
- Manually onboard first 50 users via Stripe invoices

**If video hosting fails:**
- Fallback to Vimeo (requires migration, 2-day effort)
- Self-hosted video (S3 + CloudFront, not DRM-protected)

**If content creation behind schedule:**
- Launch with 5 lessons instead of 10 (1 track only)
- Drip-release lessons weekly (keep users engaged)

**If code execution sandbox unreliable:**
- Disable live execution for MVP, show pre-recorded outputs
- Users can copy code to local environment (not ideal, but unblocks launch)

---

## 9. Milestones & Phasing

### Phase 1: MVP Launch (Weeks 1-8)

**Goal:** Launch functional platform with 10 lessons, payment, and core learning experience.

#### Week 1-2: Foundation & Setup
- **Dev Setup:**
  - Repo initialized (Next.js, TypeScript, Tailwind)
  - Supabase project created, database schema deployed
  - Vercel deployment pipeline configured
  - Environment variables (Stripe, Supabase, Cloudflare)
- **Design:**
  - Design system finalized (colors, typography, components)
  - Wireframes for landing page, lesson page, dashboard
- **Content:**
  - First 5 lessons scripted (Full-Stack track)

**Deliverable:** Dev environment ready, design mockups approved, content pipeline started.

---

#### Week 3-4: Core Features
- **Authentication:**
  - Email/password signup + login
  - Google OAuth
  - Email verification flow
- **User Dashboard:**
  - Progress overview (tracks, lessons, percentage)
  - "Continue Learning" CTA
- **Curriculum Pages:**
  - Track listing (Full-Stack, iOS)
  - Module listing
  - Lesson listing (titles, durations, lock icons)
- **Content:**
  - First 5 lessons recorded and edited

**Deliverable:** Users can sign up, browse curriculum, see progress (no lessons playable yet).

---

#### Week 5-6: Lesson Experience
- **Lesson Page:**
  - Video player (Cloudflare Stream, basic controls)
  - Written content (markdown rendering)
  - Monaco code editor (JavaScript/TypeScript)
  - Code execution (Web Containers)
  - Exercise interface (coding challenges, quizzes)
- **Progress Tracking:**
  - Save video timestamp
  - Track exercise completion
  - Mark lesson completed
- **Content:**
  - Next 5 lessons recorded (iOS track)

**Deliverable:** Users can watch videos, write/run code, complete exercises.

---

#### Week 7: Payments & Paywall
- **Stripe Integration:**
  - Checkout flow (monthly, annual)
  - Webhook handling (grant/revoke access)
  - Account settings (view subscription, cancel)
- **Paywall:**
  - Modal after free lesson
  - Lock non-free lessons
- **Content:**
  - All 10 lessons uploaded to Cloudflare Stream

**Deliverable:** Users can subscribe, free → paid conversion flow complete.

---

#### Week 8: Launch Prep & QA
- **Landing Page:**
  - Hero, curriculum overview, pricing, CTA
  - SEO optimization (meta tags, structured data)
- **Testing:**
  - End-to-end tests (Playwright)
  - Manual QA (all user flows)
  - Load testing (simulate 100 concurrent users)
- **Marketing:**
  - Blog posts written (3-5 posts for SEO)
  - Social media accounts created
  - Launch email list (from waitlist)

**Deliverable:** Platform live, 10 lessons available, payment functional.

---

### Phase 2: Curriculum Expansion (Weeks 9-20, 12 weeks)

**Goal:** Expand to full 75-lesson curriculum, add admin CMS, improve UX.

#### Weeks 9-12: Admin CMS
- **Lesson Authoring:**
  - Create/edit lesson form
  - Exercise builder
  - Preview mode
- **Curriculum Management:**
  - Drag-and-drop lesson reordering
  - Publish/unpublish
- **Content:**
  - Lessons 6-20 created (both tracks)

**Deliverable:** Instructors can create lessons without dev involvement.

---

#### Weeks 13-16: Advanced Code Execution
- **Swift Sandbox:**
  - Cloud VM setup (macOS, Docker)
  - Swift code execution API
  - iOS lessons now fully interactive
- **Live Preview (Full-Stack):**
  - React/Next.js preview pane
  - Multi-file editor (tabs)
- **Content:**
  - Lessons 21-40 created

**Deliverable:** All code execution environments functional.

---

#### Weeks 17-20: UX Enhancements
- **Bookmarks & Notes:**
  - Save lessons, add personal notes
  - Search notes
- **Achievements:**
  - Badge system
  - Streak tracking
- **Content:**
  - Lessons 41-75 created (curriculum complete)

**Deliverable:** Full 75-lesson curriculum live, engagement features active.

---

### Phase 3: Community & Retention (Weeks 21-28, 8 weeks)

**Goal:** Build community features, improve retention, optimize conversion.

#### Weeks 21-24: Discussion Forums
- **Forum Implementation:**
  - Threaded discussions per lesson
  - Upvote/downvote
  - Mark solutions
- **Moderation Tools:**
  - Flag content
  - Admin delete/lock threads

**Deliverable:** Users can discuss lessons, ask questions.

---

#### Weeks 25-28: Discord + Analytics
- **Discord Integration:**
  - OAuth flow
  - Auto-assign roles
  - Subscriber-only channels
- **Advanced Analytics:**
  - Funnel analysis (signup → paid)
  - Cohort retention charts
  - Lesson drop-off heatmaps
- **A/B Testing:**
  - Test paywall copy variations
  - Test pricing page layouts

**Deliverable:** Community active, data-driven optimization running.

---

### Post-Phase 3: Ongoing Optimization

**Continuous Improvement:**
- Monthly content releases (new lessons, updated exercises)
- A/B test pricing, paywall, landing page
- User feedback loops (NPS surveys, support tickets)
- Performance monitoring (Sentry, PostHog)
- SEO content marketing (blog posts, guest articles)

**Metrics to Monitor:**
- Free → Paid conversion rate (target 20%)
- Monthly churn (target <5%)
- Lesson completion rate (target 40%)
- NPS (target 50+)
- Revenue (MRR, ARR growth)

---

## Next Steps for Stakeholders

### For Sally (UX Designer)
- Use this PRD to create:
  - **Screen mockups:** Landing page, lesson page, dashboard, paywall modal
  - **User flows:** Signup → free lesson → paywall → subscription
  - **Design system:** Components (buttons, cards, modals), color palette, typography
- Prioritize P0 features (MVP screens first)
- Collaborate with Winston on API data contracts (what data does each screen need?)

---

### For Winston (Architect)
- Use this PRD to create:
  - **Technical architecture document:**
    - System diagram (frontend, backend, database, external services)
    - API design (endpoint contracts, request/response schemas)
    - Database schema (tables, relationships, indexes)
    - Code execution architecture (Web Containers vs cloud VMs)
    - Security model (auth flow, DRM, sandboxing)
  - **Infrastructure plan:**
    - Vercel deployment setup
    - Supabase configuration
    - Cloudflare Stream integration
    - Monitoring/logging (Sentry, PostHog)

---

### For Bob (Scrum Master)
- Use this PRD to create:
  - **User story breakdown:**
    - Convert Epic 1-6 into Jira/Linear stories
    - Estimate story points (Fibonacci scale)
    - Assign to sprints (2-week sprints, 8 sprints for MVP)
  - **Sprint planning:**
    - Sprint 1-2: Foundation + Auth
    - Sprint 3-4: Lesson experience
    - Sprint 5-6: Payments + Paywall
    - Sprint 7-8: Launch prep
  - **Dependency tracking:**
    - Content creation timeline (10 lessons ready by Week 8)
    - External service setup (Stripe, Supabase, Cloudflare)
  - **Risk mitigation:**
    - Identify blockers (e.g., Stripe verification delay)
    - Buffer time for QA and bug fixes

---

## Approval & Sign-Off

**Document Status:** Draft for Review  
**Review Requested From:**
- [ ] Sally (UX Designer) - Design feasibility
- [ ] Winston (Architect) - Technical feasibility
- [ ] Bob (Scrum Master) - Sprint planning readiness
- [ ] Product Lead (if applicable) - Strategic alignment

**Approval Criteria:**
- All stakeholders have reviewed and provided feedback
- No major scope gaps identified
- Technical feasibility confirmed
- Timeline realistic given team capacity

**Next Version:** Incorporate feedback, finalize for sprint planning.

---

**End of PRD**
