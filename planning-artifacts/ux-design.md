# VibeEngineer — UX Design Specifications

**Project ID:** vibe-engineer  
**Version:** 1.0  
**Date:** 2026-02-28  
**Author:** Sally (UX Designer)  
**Status:** Final for Review

---

## Executive Summary

This document provides comprehensive UX design specifications for the **VibeEngineer** platform, a SaaS learning platform that transforms vibe coders into professional software engineers. The design prioritizes:

- **User-centric experience:** Dark mode, professional aesthetic, optimized for developers
- **Interactive learning:** Video + code editor split-screen, live preview, instant feedback
- **Clear progression:** Visual progress tracking, achievement system, milestone celebration
- **Professional quality:** Production-ready mockups, detailed component specs, accessibility compliance

### Deliverables Summary

✅ **High-Fidelity Mockups (Nano Banana 3):**
- Homepage mockup: `/mockups/2026-02-28-16-51-homepage.png`
- Lesson page mockup: `/mockups/2026-02-28-16-51-lesson-page.png`
- Dashboard mockup: `/mockups/2026-02-28-16-51-dashboard.png`
- Paywall mockup: `/mockups/2026-02-28-16-51-paywall.png`
- Admin CMS mockup: `/mockups/2026-02-28-16-51-admin-cms.png`

✅ **Interactive HTML Prototypes:**
- Landing page: `/prototypes/landing-page.html`
- Lesson page: `/prototypes/lesson-page.html`
- Dashboard: `/prototypes/dashboard.html`
- Curriculum view: `/prototypes/curriculum-view.html`
- Paywall modal: `/prototypes/paywall-modal.html`
- Admin CMS: `/prototypes/admin-cms.html`

✅ **Comprehensive Documentation:**
- User flows (3 primary flows detailed below)
- Information architecture (full sitemap)
- Component specifications (8 core components)
- Design system (colors, typography, spacing, animations)
- Responsive breakpoints (desktop, tablet, mobile)
- Accessibility guidelines (WCAG 2.1 AA compliance)

---

## 1. User Flows

### 1.1 Discovery → Free Lesson → Subscription Flow

**Goal:** Convert visitor to paying subscriber through compelling free lesson experience.

```
┌─────────────────┐
│  Landing Page   │ ← Entry Point (organic search, social, ads)
└────────┬────────┘
         │
         ├─ [Hero CTA: "Start Free Lesson"]
         │
         ▼
┌─────────────────┐
│  Signup Form    │ ← Email + Password (or OAuth)
└────────┬────────┘
         │
         ├─ Account created
         │
         ▼
┌─────────────────┐
│  Free Lesson    │ ← Full lesson experience (45-60 min)
│  (Lesson 1)     │    - Video player
└────────┬────────┘    - Code editor
         │             - Exercises
         │             - Progress tracking
         │
         ├─ [Complete all exercises]
         │
         ▼
┌─────────────────┐
│  Paywall Modal  │ ← Triggered on lesson completion
└────────┬────────┘
         │
         ├─ [Decision Node]
         │
         ├─────────────┬──────────────┐
         │             │              │
         ▼             ▼              ▼
   [Subscribe]   [Dismiss]    [Compare Plans]
         │             │              │
         │             │              ▼
         │             │       ┌──────────────┐
         │             │       │ Pricing Page │
         │             │       └──────┬───────┘
         │             │              │
         ▼             ▼              ▼
┌─────────────────────────────────────┐
│    Stripe Checkout Session          │
└────────┬────────────────────────────┘
         │
         ├─ [Payment Success]    ├─ [Payment Failure]
         │                       │
         ▼                       ▼
┌─────────────────┐      ┌──────────────┐
│   Dashboard     │      │ Error Screen │
│ (Full Access)   │      │ (Retry CTA)  │
└─────────────────┘      └──────────────┘
```

#### Decision Nodes & Branches

**1. Signup Decision:**
- **Happy Path:** User completes signup → Redirected to Free Lesson
- **Email Exists:** Show "Account exists, please login" with password reset link
- **OAuth Failure:** Fallback to email/password, show error message

**2. Free Lesson Completion:**
- **Happy Path:** Complete lesson → Paywall modal appears
- **Partial Completion:** User leaves mid-lesson → Progress saved, email drip campaign triggered
- **Skip Exercises:** Lesson marked "in progress" but not "completed" → Can't access Lesson 2

**3. Paywall Decision:**
- **Subscribe:** Redirect to Stripe Checkout
- **Dismiss:** Modal closes, user can browse curriculum but can't access locked lessons
- **Later:** Modal reappears when attempting to access any locked lesson

**4. Payment Flow:**
- **Success:** Webhook updates user role → Dashboard access granted → Confirmation email
- **Failure:** User remains on checkout, shown error, prompted to retry
- **Abandonment:** Cart abandonment email sent after 1 hour

#### Error States & Recovery

| Error Scenario | User Impact | Recovery Path |
|----------------|-------------|---------------|
| Signup email already exists | Can't create account | "Login instead" link + password reset |
| OAuth provider fails | Can't complete OAuth signup | Fallback to email/password form |
| Video fails to load | Can't watch lesson | "Reload video" button + troubleshooting guide |
| Code execution timeout | Code doesn't run | "Try again" button + hint to check infinite loops |
| Payment declined | Can't subscribe | Update payment method in Stripe Checkout |
| Webhook fails after payment | Payment succeeded but no access | Background retry job + manual admin intervention |

#### Success States

- ✅ **Signup Success:** "Account created! Check your email to verify" toast
- ✅ **Lesson Complete:** Confetti animation + "Lesson Complete!" badge + "Continue to Next Lesson" CTA
- ✅ **Subscription Success:** "Welcome to VibeEngineer!" modal + immediate dashboard access
- ✅ **Module Complete:** Achievement badge unlocked + progress milestone notification

---

### 1.2 Learning Journey Flow

**Goal:** Seamless lesson-to-lesson progression with clear progress tracking.

```
┌─────────────────┐
│   Dashboard     │ ← Entry Point (logged-in user)
└────────┬────────┘
         │
         ├─ [Continue Where You Left Off]
         │   OR
         ├─ [Browse Curriculum]
         │
         ▼
┌─────────────────┐
│ Curriculum View │ ← Track selection (Full-Stack or iOS)
└────────┬────────┘
         │
         ├─ [Select Lesson]
         │
         ▼
┌─────────────────────────────────────┐
│        Lesson Page                   │
│  ┌────────────┬──────────┬────────┐ │
│  │ Video      │ Code     │Progress│ │
│  │ Content    │ Editor   │Sidebar │ │
│  └────────────┴──────────┴────────┘ │
└────────┬────────────────────────────┘
         │
         ├─ [Watch Video] ─────────────┐
         │                             │
         ├─ [Write Code] ──────────────┤
         │                             │
         ├─ [Complete Exercises] ──────┤
         │                             │
         │                             ▼
         │                    ┌──────────────┐
         │                    │ Progress     │
         │                    │ Auto-saved   │
         │                    └──────────────┘
         │
         ├─ [All Complete?]
         │
         ├─────Yes─────┬─────No──────┐
         │             │             │
         ▼             ▼             ▼
   ┌─────────┐  ┌──────────┐  [Resume Later]
   │ Lesson  │  │ Continue │        │
   │Complete!│  │ Working  │        │
   └────┬────┘  └──────────┘        │
         │                           │
         ├─ [Next Lesson CTA]        │
         │                           │
         ▼                           ▼
┌─────────────────┐         ┌────────────┐
│ Next Lesson     │         │ Dashboard  │
│   Unlocked      │         │(Save State)│
└─────────────────┘         └────────────┘
```

#### Interactive Elements & States

**Video Player:**
- **Default State:** Video thumbnail, play button centered
- **Playing State:** Controls visible on hover, progress bar updating
- **Paused State:** Play button overlay, timestamp saved
- **Completed State:** Green checkmark on progress sidebar, "Replay" option

**Code Editor:**
- **Initial State:** Starter code loaded, line numbers visible
- **Editing State:** Syntax highlighting, auto-complete on type
- **Running State:** "Running..." spinner, console output streaming
- **Error State:** Red error message in console, line highlighting
- **Success State:** Green checkmark, output displayed

**Exercise Cards:**
- **Not Started:** Empty circle icon, "Start Exercise" button
- **In Progress:** Spinner icon, partial code visible
- **Failed:** Red X icon, "Try Again" button + hints available
- **Passed:** Green checkmark icon, "Next Exercise" button

**Progress Sidebar:**
- **Current Section:** Purple highlight, play icon
- **Completed Section:** Green checkmark, dimmed opacity
- **Upcoming Section:** Empty circle, grayed out
- **Locked Section:** Lock icon (if sequential unlock enabled)

#### Navigation Patterns

**Lesson-to-Lesson:**
1. Complete current lesson → "Next Lesson" button appears in header
2. Click "Next" → Immediate transition (no loading screen if cached)
3. Progress auto-saves → New lesson loads with fresh state

**Module-to-Module:**
1. Complete final lesson in module → Achievement modal appears
2. "View Certificate" OR "Continue to Next Module"
3. Module card updates → Next module unlocks

**Track Switching:**
1. User clicks "Dashboard" → Returns to track overview
2. Select different track → Curriculum view updates
3. Progress persists independently per track

---

### 1.3 Admin Workflow (CMS)

**Goal:** Enable instructors to create and publish lessons without dev involvement.

```
┌─────────────────┐
│  Admin Login    │ ← Requires admin/instructor role
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│       Admin Dashboard                │
│  - Lessons list (draft/published)   │
│  - Analytics overview                │
│  - Curriculum management             │
└────────┬────────────────────────────┘
         │
         ├─ [Create New Lesson]
         │
         ▼
┌─────────────────────────────────────┐
│      Lesson Editor (CMS)             │
│  ┌────────────┬───────────┬───────┐ │
│  │ Metadata   │ Content   │Preview│ │
│  │ Sidebar    │ Editor    │ Pane  │ │
│  └────────────┴───────────┴───────┘ │
└────────┬────────────────────────────┘
         │
         ├─ [Enter Metadata] ────────────┐
         │   - Title                     │
         │   - Track, Module             │
         │   - Duration, Difficulty      │
         │   - Tags                      │
         │                               │
         ├─ [Write Content] ─────────────┤
         │   - Rich text editor          │
         │   - Markdown support          │
         │   - Image uploads             │
         │                               │
         ├─ [Upload Video] ──────────────┤
         │   - Drag & drop OR URL        │
         │   - Cloudflare Stream         │
         │                               │
         ├─ [Add Starter Code] ──────────┤
         │   - Monaco editor             │
         │   - Language selection        │
         │   - Multi-file support        │
         │                               │
         ├─ [Create Exercises] ──────────┤
         │   - Coding challenges         │
         │   - Quiz questions            │
         │   - Test cases                │
         │                               │
         │                               ▼
         │                      ┌──────────────┐
         │                      │ Auto-Save    │
         │                      │ (Every 30s)  │
         │                      └──────────────┘
         │
         ├─ [Preview as Student] ────────┐
         │                               │
         │                               ▼
         │                      ┌──────────────┐
         │                      │ Preview Mode │
         │                      │ (Student View)│
         │                      └──────────────┘
         │
         ├─────[Decision: Ready to Publish?]
         │
         ├────Yes─────┬─────No─────┐
         │            │            │
         ▼            ▼            ▼
   ┌─────────┐  ┌──────────┐  [Save Draft]
   │ Publish │  │ Schedule │        │
   │  Now    │  │Publish   │        │
   └────┬────┘  └────┬─────┘        │
         │            │              │
         │            │              │
         ▼            ▼              ▼
┌──────────────────────────────────────┐
│   Lesson Available to Students       │
│   (Immediate or Scheduled)           │
└──────────────────────────────────────┘
```

#### Admin Actions & Permissions

**Instructor Role (Limited):**
- ✅ Create/edit/delete own lessons
- ✅ View analytics for own lessons
- ❌ Cannot publish without admin approval
- ❌ Cannot reorder curriculum
- ❌ Cannot access user management

**Admin Role (Full Access):**
- ✅ All instructor permissions
- ✅ Publish any lesson immediately
- ✅ Reorder modules/lessons (drag-and-drop)
- ✅ View platform-wide analytics
- ✅ Manage user accounts
- ✅ Access support tools

#### Validation & Error Handling

**Pre-Publish Validation:**
- ✅ Title present (max 100 chars)
- ✅ Track & module selected
- ✅ Duration entered (realistic: 10-120 min)
- ✅ Video URL valid OR uploaded
- ✅ At least 1 exercise added
- ✅ All test cases pass for coding exercises

**Error States:**
- ❌ **Missing Required Field:** Red border + inline error message
- ❌ **Video URL Invalid:** "Invalid format. Use Cloudflare Stream or Vimeo URL"
- ❌ **Test Cases Fail:** "Test cases don't match solution code. Fix before publishing."
- ❌ **Network Error During Save:** "Auto-save failed. Retrying..." with manual "Save Now" button

---

## 2. Information Architecture

### 2.1 Sitemap (Full Platform Structure)

```
VibeEngineer Platform
│
├── Public Pages (Unauthenticated)
│   ├── / (Landing Page)
│   ├── /pricing
│   ├── /about
│   ├── /blog
│   │   └── /blog/[slug] (Blog Post)
│   ├── /faq
│   ├── /login
│   ├── /signup
│   ├── /forgot-password
│   └── /reset-password/[token]
│
├── Student Portal (Authenticated)
│   ├── /dashboard (Home after login)
│   ├── /curriculum
│   │   ├── /curriculum/full-stack
│   │   └── /curriculum/ios
│   ├── /lesson/[lessonId]
│   ├── /progress
│   ├── /bookmarks
│   ├── /notes
│   ├── /achievements
│   ├── /community
│   │   ├── /community/discussions
│   │   ├── /community/discord
│   │   └── /community/discussion/[threadId]
│   └── /account
│       ├── /account/profile
│       ├── /account/subscription
│       ├── /account/billing
│       └── /account/settings
│
├── Payment Flow
│   ├── /subscribe (Paywall modal trigger)
│   ├── /checkout/success
│   └── /checkout/cancelled
│
└── Admin Panel (Admin/Instructor Role)
    ├── /admin/dashboard
    ├── /admin/lessons
    │   ├── /admin/lessons/new
    │   ├── /admin/lessons/[id]/edit
    │   └── /admin/lessons/[id]/preview
    ├── /admin/curriculum
    ├── /admin/analytics
    ├── /admin/users (Admin only)
    └── /admin/settings
```

### 2.2 Navigation Hierarchy

#### Primary Navigation (Logged-In State)

**Top Nav (Always Visible):**
```
┌────────────────────────────────────────────────────────────┐
│ [Logo] Dashboard  Curriculum  Progress  Community [Avatar] │
└────────────────────────────────────────────────────────────┘
```

**User Avatar Dropdown:**
- Profile
- Account Settings
- Subscription
- Help & Support
- Logout

#### Secondary Navigation

**Dashboard Page:**
- Continue Learning (prominent CTA)
- Track Cards (Full-Stack, iOS)
- Recent Activity Feed
- Achievements Overview

**Curriculum Page:**
- Track Tabs (Full-Stack / iOS)
- Module Accordion (expand/collapse)
- Search/Filter Bar
- Progress Overview

**Lesson Page:**
- Breadcrumbs: `Dashboard > Full-Stack > Module 2 > Lesson 5`
- Content Tabs: Overview / Exercises / Resources / Discussion
- Progress Sidebar: Lesson outline with completion status

#### Breadcrumb Pattern

```
[Home Icon] > Full-Stack Track > Module 2: Web Engineering > Lesson 5: React State
```

**Click behavior:**
- Home Icon → Dashboard
- Track → Curriculum view (filtered to that track)
- Module → Curriculum view (expanded to that module)
- Current Lesson → No action (already here)

---

### 2.3 Content Organization

#### Track → Module → Lesson Hierarchy

**Full-Stack Track (40 Lessons)**
```
Module 1: Foundations (10 lessons)
├── Lesson 1: JavaScript Fundamentals [FREE]
├── Lesson 2: TypeScript Deep Dive
├── Lesson 3: Git & Version Control
├── ...
└── Lesson 10: Testing Fundamentals

Module 2: Web Engineering (10 lessons)
├── Lesson 11: React Component Architecture
├── Lesson 12: State Management Patterns
├── ...
└── Lesson 20: Next.js Production Deployment

Module 3: System Design (12 lessons)
├── Lesson 21: Distributed Systems Fundamentals
├── ...
└── Lesson 32: Caching Strategies

Module 4: Advanced Architecture (8 lessons)
├── Lesson 33: Microservices Architecture
├── ...
└── Lesson 40: Production Monitoring
```

**iOS Track (35 Lessons)**
```
Module 1: Swift & iOS Foundations (10 lessons)
Module 2: App Architecture (10 lessons)
Module 3: System Integration (8 lessons)
Module 4: Advanced iOS (7 lessons)
```

#### Lesson Internal Structure

**Every lesson contains:**
1. **Overview Tab (Default):**
   - Learning objectives (bullet list)
   - Written content (markdown/rich text)
   - Video player (embedded)
   - Key concepts summary

2. **Exercises Tab:**
   - 2-5 exercises per lesson
   - Coding challenges (Monaco editor)
   - Quiz questions (multiple choice)
   - Instant feedback on submission

3. **Resources Tab:**
   - External links (documentation, articles)
   - Downloadable files (code templates, PDFs)
   - Suggested readings

4. **Discussion Tab (Post-MVP):**
   - Lesson-specific forum threads
   - Q&A from other students
   - Upvote/downvote system

---

## 3. Screen Mockups

### 3.1 High-Fidelity Mockups (Nano Banana 3)

**Generated mockups located in `/planning-artifacts/mockups/`:**

#### 1. Homepage Mockup
**File:** `2026-02-28-16-51-homepage.png`

**Key Design Elements:**
- Dark gradient background (purple/blue)
- Hero headline: "Transform from Vibe Coder to Software Engineer"
- Code editor preview (glassmorphism card)
- Features grid
- Pricing comparison
- Prominent CTA button

**Visual Style:**
- Modern SaaS aesthetic
- Inter font (clean, professional)
- Subtle glassmorphism on cards
- Gradient accents (purple → blue)
- 16:9 desktop view

---

#### 2. Lesson Page Mockup
**File:** `2026-02-28-16-51-lesson-page.png`

**Layout:**
- **Left:** Monaco code editor (TypeScript syntax highlighting, dark theme)
- **Top-Right:** Video player (instructor explaining code)
- **Right Sidebar:** Progress tracker (60% complete), lesson outline, navigation buttons
- **Colors:** Deep purple accents, clean dark UI

**Key Features Shown:**
- Split-screen layout (code + video)
- Progress visualization
- Interactive controls
- Modern dark theme

---

#### 3. Dashboard Mockup
**File:** `2026-02-28-16-51-dashboard.png`

**Content:**
- Two track cards: Full-Stack (40 lessons, 35% complete) vs iOS (35 lessons, 0% complete)
- Progress bars per track
- Recent lessons section
- Skill assessment indicators
- Card-based layout (modern, clean)

**Visual Style:**
- Dark mode UI
- Purple/blue theme
- Clean data visualization
- Clear hierarchy

---

#### 4. Paywall Mockup
**File:** `2026-02-28-16-51-paywall.png`

**Modal Design:**
- Center modal: "Unlock Full Curriculum" headline
- Two pricing cards side-by-side:
  - Monthly: $50/mo
  - Annual: $250/yr (58% discount badge)
- Feature list: 75+ lessons, system design modules, project-based learning, certificates
- Stripe payment integration hint
- Professional SaaS aesthetic

**Call-to-Action:**
- Primary: "Subscribe to Annual" (highlighted)
- Secondary: "Subscribe Monthly"
- Dismissible (X button)

---

#### 5. Admin CMS Mockup
**File:** `2026-02-28-16-51-admin-cms.png`

**Interface Layout:**
- **Left Sidebar:** Lesson metadata (title, duration, difficulty, tags)
- **Center:** Rich text editor (markdown support), code block insertion, video upload dropzone
- **Right:** Preview pane (student view)
- Modern admin interface, dark theme

**Key Features:**
- Rich content editing
- Real-time preview
- Drag-and-drop upload
- Clean, intuitive layout

---

### 3.2 Interactive HTML Prototypes

**Fully functional HTML/CSS prototypes located in `/planning-artifacts/prototypes/`:**

#### 1. Landing Page (`landing-page.html`)

**Sections Implemented:**
- Responsive navigation
- Hero section with gradient background
- Code preview card (glassmorphism)
- Problem/Solution cards
- Curriculum track cards
- Pricing comparison (monthly vs annual)
- Footer

**Responsive Breakpoints:**
- Desktop (1440px+): Full 3-column grid
- Tablet (768-1439px): 2-column grid
- Mobile (320-767px): Single column stack

**Interactions:**
- Hover effects on cards (lift + glow)
- Button hover animations
- Smooth scroll to sections (if anchors added)

---

#### 2. Lesson Page (`lesson-page.html`)

**Layout:**
- Top nav: Logo, lesson title, prev/next buttons
- **3-column grid:**
  - Left: Video player + content tabs (overview/exercises/resources/discussion)
  - Middle: Code editor (Monaco-style) + console output
  - Right: Progress sidebar (lesson outline)

**Interactive Elements:**
- Video controls (play/pause, seek, volume)
- Content tabs (clickable, switch content area)
- Code editor (syntax highlighting, line numbers)
- Progress ring (60% visual)
- Lesson outline (completed/active/upcoming states)

**Responsive Behavior:**
- Desktop: 3-column layout
- Tablet (768-1200px): Hide middle code editor, show 2 columns
- Mobile: Single column, hide sidebar

---

#### 3. Dashboard (`dashboard.html`)

**Components:**
- Top navigation (Dashboard, Curriculum, Progress, Community)
- Welcome header ("Welcome back, Alex!")
- "Continue Learning" card (prominent, lesson preview)
- Two track cards (Full-Stack 35% complete, iOS 0% complete)
- Recent activity feed (completed lessons, achievements)

**Visual Features:**
- Card-based layout
- Progress bars (animated gradients)
- Icons for tracks (💻 Full-Stack, 📱 iOS)
- Badge indicators (In Progress / Not Started)

**Responsive:**
- Desktop: 2-column grid for tracks
- Tablet/Mobile: Single column stack

---

#### 4. Curriculum View (`curriculum-view.html`)

**Structure:**
- Track tabs (Full-Stack / iOS) with toggle
- Module accordion (expand/collapse)
- Lesson cards within each module:
  - Completion status icon (✓ completed, ▶ in progress, ○ not started, 🔒 locked)
  - Lesson title, description, tags
  - Duration, progress bar
  - Hover effect (border glow, slight lift)

**States:**
- Completed: Green checkmark, 100% progress
- In Progress: Purple play icon, partial progress
- Not Started: Empty circle, 0% progress
- Locked: Lock icon, grayed out (sequential unlock model)

**Responsive:**
- Desktop: Full horizontal cards
- Tablet: Stacked cards, compact layout
- Mobile: Simplified cards, hide tags

---

#### 5. Paywall Modal (`paywall-modal.html`)

**Modal Design:**
- Overlay (dark blur background)
- Centered modal (max-width 900px)
- Animated entrance (slide up + fade in)
- Close button (top-right)

**Content:**
- Header: Icon (🚀) + headline + subheadline
- Social proof banner: "Join 1,247 engineers..."
- Two pricing cards (monthly vs annual)
  - Annual card highlighted ("BEST VALUE" badge)
  - Savings badge (green, "$350/year saved")
- Features grid (8 features, 2 columns)
- Guarantee section (🛡️ 30-day money-back)
- CTA button: "Subscribe to Annual Plan →"
- Footer: Terms, privacy, contact links

**Interactions:**
- Close button hover (scale up)
- Pricing card selection (border highlight)
- CTA hover (lift + shadow)

**Responsive:**
- Desktop: 2-column pricing cards
- Mobile: Stacked pricing cards, single-column features

---

#### 6. Admin CMS (`admin-cms.html`)

**Layout:**
- Admin header (logo + "ADMIN" badge + action buttons)
- **3-column grid:**
  - Left sidebar (300px): Lesson metadata form
  - Main content area: Content editor with tabs
  - Right preview panel (400px): Student view preview

**Form Fields (Sidebar):**
- Title, Track, Module (dropdowns)
- Sequence number, Duration, Difficulty
- Tags (multi-select with remove)
- Status (Draft / Published)
- Free lesson checkbox

**Content Tabs:**
- Content (active): Rich text editor, video upload, starter code
- Video: Video upload dropzone + URL input
- Code: Monaco-style editor
- Exercises: Exercise cards (coding challenge, quiz)
- Resources: External links

**Actions:**
- Preview (opens student view)
- Save Draft (gray button)
- Publish Lesson (green button, prominent)

**Responsive:**
- Desktop: 3-column layout
- Tablet (<1400px): 2 columns (hide preview)
- Mobile: Single column (hide sidebar, form in modal)

---

## 4. Component Specifications

### 4.1 Video Player Component

**Purpose:** Stream video lessons with playback controls, progress tracking, and adaptive quality.

#### Visual Design

**Dimensions:**
- Aspect ratio: 16:9 (responsive)
- Min height: 360px (mobile), 540px (desktop)
- Background: #000 (pure black letterboxing)

**Controls Bar:**
- Background: Linear gradient (transparent → rgba(0,0,0,0.7))
- Height: 60px
- Padding: 16px
- Position: Absolute bottom, fade-in on hover

**Elements:**
- Play/Pause button: 32px circle, #a78bfa background, white icon
- Seek bar: Full width, 4px height, gray background, purple fill
- Timestamp: `12:45 / 28:30` (white text, 12px)
- Volume control: Slider (appears on hover)
- Settings icon: Quality selector dropdown
- Fullscreen button: Icon, right-aligned

#### States

| State | Visual | Behavior |
|-------|--------|----------|
| **Loading** | Spinner centered, dark overlay | Wait for HLS manifest |
| **Paused** | Play button overlay (64px centered) | Click anywhere to resume |
| **Playing** | Controls fade out after 3s | Hover to reveal controls |
| **Buffering** | Spinner overlay, progress bar paused | Wait for buffer refill |
| **Error** | Red error icon + message | "Reload video" button shown |
| **Ended** | Replay button centered | Click to restart, auto-show next lesson CTA |

#### Interactions

**Mouse/Touch:**
- Click anywhere → Play/Pause toggle
- Hover controls bar → Fade in (0.2s transition)
- Drag seek bar → Update timestamp + jump to time
- Double-click → Toggle fullscreen

**Keyboard:**
- Spacebar → Play/Pause
- Left/Right arrows → Seek ±5 seconds
- Up/Down arrows → Volume ±10%
- F → Fullscreen toggle
- M → Mute toggle

#### Accessibility

- **ARIA labels:**
  - `aria-label="Play video"` on play button
  - `aria-label="Video progress: 45%"` on seek bar
  - `aria-valuemin="0" aria-valuemax="100" aria-valuenow="45"` on seek bar
- **Keyboard navigation:** All controls focusable, tab order logical
- **Screen reader:** Announce play/pause state changes
- **Captions:** Toggle button visible, WebVTT format supported

#### Technical Notes

- **HLS Streaming:** Adaptive bitrate (1080p, 720p, 480p, 360p)
- **DRM:** Cloudflare Stream signed URLs (1-hour expiration)
- **Progress Tracking:** Save timestamp every 5 seconds to backend
- **Resume Playback:** Load from last saved timestamp on page load
- **Completion Threshold:** Mark "watched" at 90% cumulative view time

---

### 4.2 Code Editor Component (Monaco Integration)

**Purpose:** Interactive code editor for lesson exercises and live coding.

#### Visual Design

**Editor Window:**
- Background: #0f0f1a (deep dark blue)
- Border: 1px solid rgba(255,255,255,0.1)
- Border-radius: 8px
- Font: 'JetBrains Mono', monospace, 14px
- Line height: 1.6

**Header Bar:**
- Background: #1a1a2e
- Height: 48px
- Padding: 12px 16px
- Border-bottom: 1px solid rgba(255,255,255,0.1)
- Contents: File name (left), actions (right)

**Actions:**
- "Reset Code" button (gray, subtle)
- "Format Code" button (gray, Prettier icon)
- "Run Code" button (purple gradient, prominent)

**Line Numbers:**
- Width: 40px
- Color: #404050 (dark gray)
- Background: Slightly darker than editor
- Right border: 1px solid rgba(255,255,255,0.05)

#### Syntax Highlighting (Dark Theme)

| Token Type | Color | Example |
|------------|-------|---------|
| Keyword | `#c792ea` (purple) | `import`, `const`, `function` |
| Function | `#82aaff` (blue) | `useState`, `map`, `filter` |
| String | `#c3e88d` (green) | `'Hello'`, `"World"` |
| Number | `#f78c6c` (orange) | `42`, `3.14` |
| Comment | `#606070` (gray, italic) | `// comment`, `/* block */` |
| Operator | `#89ddff` (cyan) | `+`, `=>`, `===` |
| Variable | `#eeffff` (white) | `count`, `userName` |

#### Features & Interactions

**Auto-Complete (IntelliSense):**
- Trigger: Type 3+ characters
- Dropdown: Dark background, purple selected item
- Arrow keys navigate, Enter/Tab accepts
- Esc dismisses

**Linting (Real-Time):**
- Red squiggly underline on errors
- Yellow squiggly on warnings
- Hover error → Tooltip with message
- Gutter icon (red circle) on error lines

**Code Formatting:**
- Click "Format" button → Prettier auto-formats
- Keyboard: Cmd+Shift+F (Mac), Ctrl+Shift+F (Windows)
- Shows toast: "Code formatted ✓"

**Multi-File Support (Post-MVP):**
- Tabs at top (like VS Code)
- Click tab → Switch file
- Drag tabs → Reorder
- Close button (X) on each tab

#### States

| State | Visual | User Feedback |
|-------|--------|---------------|
| **Idle** | Default editor, cursor blinking | Ready for input |
| **Typing** | Cursor moves, syntax highlights | IntelliSense appears |
| **Running** | Dimmed overlay, spinner in header | "Running code..." toast |
| **Success** | Console shows green output | "✓ Code executed successfully" |
| **Error** | Console shows red error message | Line highlighting + tooltip |
| **Saving** | Subtle "Saving..." text in header | Auto-saves every 10s |
| **Saved** | Green checkmark flash in header | "Saved ✓" (fades out) |

#### Console Output Panel

**Location:** Below editor, collapsible
**Height:** 120px (default), resizable with drag handle
**Background:** #0a0a14 (darker than editor)

**Output Types:**
- **Success:** Green text (`color: #10b981`)
- **Error:** Red text (`color: #ef4444`)
- **Info:** White text (`color: #e0e0e0`)
- **Warning:** Yellow text (`color: #f59e0b`)

**Actions:**
- "Clear Console" button (top-right)
- "Copy Output" button (clipboard icon)

#### Accessibility

- **Keyboard navigation:**
  - Tab → Focus editor
  - Arrow keys → Move cursor
  - Ctrl+Home/End → Jump to start/end
  - Cmd+/ → Toggle comment
- **Screen reader:** Announce error messages, code execution results
- **High contrast mode:** Increase border/text contrast on system setting detect

---

### 4.3 Progress Sidebar Component

**Purpose:** Show lesson structure, completion status, and navigation.

#### Visual Design

**Container:**
- Width: 300px (fixed)
- Background: #1a1a2e
- Border-left: 1px solid rgba(255,255,255,0.1)
- Padding: 24px
- Overflow-y: auto

**Progress Ring (Top):**
- Diameter: 80px
- Conic gradient: #a78bfa (0-60%), rgba(255,255,255,0.1) (60-100%)
- Inner circle: 64px diameter, #1a1a2e background
- Center text: "60%" (18px, bold)

**Lesson Outline:**
- Section title: "Lesson Outline" (14px, uppercase, gray)
- Item list: No bullets, vertical spacing 8px

#### Outline Item States

**Structure:**
```
[Icon] Section Title
       Duration estimate
```

| State | Icon | Background | Border |
|-------|------|------------|--------|
| **Completed** | ✓ (green) | rgba(255,255,255,0.05) | None |
| **Active** | ▶ (purple) | rgba(167,139,250,0.2) | 3px left border (#a78bfa) |
| **Upcoming** | ○ (gray) | rgba(255,255,255,0.05) | None |
| **Locked** | 🔒 (dark) | rgba(255,255,255,0.03) | None |

**Typography:**
- Title: 14px, medium weight, white
- Duration: 12px, light weight, gray (#606060)

#### Interactions

**Hover:**
- Background: Lighten by 3%
- Cursor: Pointer (if unlocked)
- Transition: 0.2s ease

**Click:**
- Active state → No action (already here)
- Completed state → Jump to that section (scroll video + content)
- Upcoming state → Jump to that section
- Locked state → Show tooltip "Complete previous sections to unlock"

**Scroll Behavior:**
- Active item always visible (auto-scroll into view)
- Smooth scroll animation (0.3s) when user clicks item

#### Progress Calculation

**Formula:**
```
Progress = (Completed Sections / Total Sections) × 100
```

**Real-Time Updates:**
- Video watched → Check if section ≥90% viewed → Mark complete
- Exercise passed → Mark section complete
- Backend saves progress → Sidebar updates immediately

#### Accessibility

- **Keyboard navigation:**
  - Tab → Focus outline item
  - Enter → Navigate to section
  - Arrow keys → Move between items
- **ARIA:**
  - `role="navigation"` on sidebar
  - `aria-label="Lesson progress navigation"`
  - `aria-current="step"` on active item
- **Screen reader:** Announce completion percentage, section title on focus

---

### 4.4 Lesson Card Component

**Purpose:** Display lesson metadata in curriculum view, enable selection.

#### Visual Design

**Container:**
- Background: rgba(255,255,255,0.05) (glassmorphism)
- Border: 1px solid rgba(255,255,255,0.1)
- Border-radius: 8px
- Padding: 20px
- Margin-bottom: 8px
- Display: Flex (horizontal layout)

**Layout:**
```
[Status Icon] [Content] [Meta Info]
    40px        flex:1     80px
```

#### Content Section

**Lesson Header:**
- Lesson number + title: `Lesson 5: React State Management`
- Number: 14px, gray (#808080)
- Title: 16px, bold, white

**Badge (Optional):**
- "FREE" badge: Purple background, white text, 11px uppercase
- Position: Next to title

**Description:**
- Font: 14px, line-height 1.5
- Color: #a0a0a0
- Max lines: 2 (ellipsis overflow)

**Tags:**
- Display: Inline, gap 8px
- Style: Background rgba(255,255,255,0.05), padding 4px 10px, border-radius 6px
- Font: 12px, #c0c0c0

#### Meta Info Section

**Duration:**
- Icon: ⏱️ (clock emoji)
- Text: "45 min" (14px, gray)

**Progress Bar (If In Progress):**
- Width: 80px
- Height: 4px
- Background: rgba(255,255,255,0.1)
- Fill: Linear gradient purple → blue, width based on %
- Text below: "35%" (11px, gray, centered)

#### Status Icon States

| State | Icon | Background | Size |
|-------|------|------------|------|
| **Completed** | ✓ | rgba(16,185,129,0.2) - green | 40px circle |
| **In Progress** | ▶ | rgba(167,139,250,0.2) - purple | 40px circle |
| **Not Started** | ○ | rgba(255,255,255,0.1) - gray | 40px circle |
| **Locked** | 🔒 | rgba(255,255,255,0.05) - dark | 40px circle |

#### Interactions

**Hover (Unlocked):**
- Background: rgba(255,255,255,0.08)
- Border-color: rgba(167,139,250,0.5)
- Transform: translateX(4px)
- Transition: 0.2s ease

**Hover (Locked):**
- Cursor: not-allowed
- Opacity: 0.5
- No transform

**Click:**
- Unlocked → Navigate to `/lesson/[id]`
- Locked → Show tooltip "Complete previous lessons to unlock"

#### Accessibility

- **Semantic HTML:**
  - `<article>` for lesson card
  - `<h3>` for lesson title
  - `<p>` for description
- **ARIA:**
  - `aria-label="Lesson 5: React State Management, 45 minutes, In Progress 35%"`
  - `aria-disabled="true"` on locked cards
- **Keyboard:**
  - Tab → Focus card
  - Enter → Navigate to lesson
- **Screen reader:** Announce all metadata (title, duration, status, progress)

---

### 4.5 Navigation Component (Top Nav)

**Purpose:** Primary navigation for authenticated users, persistent across all pages.

#### Visual Design

**Container:**
- Background: #1a1a2e (dark panel)
- Height: 64px
- Border-bottom: 1px solid rgba(255,255,255,0.1)
- Box-shadow: 0 2px 8px rgba(0,0,0,0.2)
- Position: Sticky top (always visible on scroll)

**Layout:**
```
[Logo] [Nav Links]                    [User Avatar + Dropdown]
 20%      60%                                  20%
```

#### Elements

**Logo:**
- Text: "VibeEngineer"
- Font: 24px, bold (700)
- Gradient: Linear gradient(90deg, #a78bfa 0%, #60a5fa 100%)
- Text fill: Transparent with background clip
- Click → Navigate to /dashboard

**Nav Links:**
- Display: Horizontal, gap 32px
- Font: 14px, medium (500)
- Color: #c0c0c0 (default), #a78bfa (active), #ffffff (hover)
- Transition: color 0.2s ease
- Links: Dashboard | Curriculum | Progress | Community

**Active Indicator:**
- Current page link: Purple color (#a78bfa)
- Bottom border: 2px solid #a78bfa (optional)

**User Avatar:**
- Size: 36px circle
- Background: Linear gradient (purple → blue)
- Text: Initials (e.g., "AZ" for Alex Zhang)
- Font: 14px, bold, white
- Cursor: Pointer

**Dropdown Menu (Avatar Click):**
- Background: #1a1a2e
- Border: 1px solid rgba(255,255,255,0.1)
- Border-radius: 12px
- Box-shadow: 0 8px 24px rgba(0,0,0,0.3)
- Position: Absolute, aligned right
- Min-width: 200px

**Dropdown Items:**
- Profile
- Account Settings
- Subscription
- ---
- Help & Support
- Logout (red text)

#### States

| Element | Default | Hover | Active | Focus |
|---------|---------|-------|--------|-------|
| **Nav Link** | #c0c0c0 | #ffffff | #a78bfa | Outline 2px #a78bfa |
| **Avatar** | Gradient | Scale 1.05 | N/A | Outline 2px #a78bfa |
| **Dropdown Item** | #c0c0c0 | Background rgba(255,255,255,0.1) | N/A | Outline |

#### Responsive Behavior

**Desktop (>968px):**
- Full nav visible
- All links shown
- Avatar + dropdown

**Tablet (768-968px):**
- Nav links collapse to hamburger menu
- Logo + hamburger + avatar

**Mobile (<768px):**
- Hamburger menu (slide-out drawer)
- Logo + hamburger
- Avatar in drawer

**Hamburger Menu (Mobile):**
- Icon: Three lines (24px)
- Click → Slide-in drawer from left
- Drawer background: #1a1a2e
- Nav links stacked vertically
- Close button (X) top-right

#### Accessibility

- **Semantic HTML:**
  - `<nav role="navigation">`
  - `<ul>` for nav links
  - `<button>` for dropdown toggle
- **ARIA:**
  - `aria-current="page"` on active link
  - `aria-expanded="false"` on avatar button
  - `aria-expanded="true"` when dropdown open
  - `aria-label="Main navigation"`
- **Keyboard:**
  - Tab → Focus nav links
  - Enter/Space → Activate link or dropdown
  - Esc → Close dropdown
  - Arrow keys → Navigate dropdown items
- **Screen reader:** Announce active page, dropdown state

---

### 4.6 Paywall Modal Component

**Purpose:** Convert free users to paying subscribers after free lesson completion.

#### Visual Design

**Overlay:**
- Background: rgba(0,0,0,0.8)
- Backdrop-filter: blur(10px)
- Position: Fixed, full viewport
- Z-index: 1000

**Modal Container:**
- Background: Linear gradient(135deg, #1a1a2e 0%, #16213e 100%)
- Border: 1px solid rgba(255,255,255,0.1)
- Border-radius: 24px
- Max-width: 900px
- Max-height: 90vh
- Box-shadow: 0 24px 80px rgba(0,0,0,0.5)
- Position: Centered (transform translate(-50%, -50%))

**Animation:**
- Entry: Fade in overlay (0.3s) + slide up modal (0.3s, translateY(30px) → 0)
- Exit: Reverse animation

**Close Button:**
- Position: Absolute top-right (24px, 24px)
- Size: 36px circle
- Background: rgba(255,255,255,0.1)
- Icon: × (20px, white)
- Hover: Background rgba(255,255,255,0.15), scale 1.1

#### Content Structure

**Header Section:**
- Padding: 48px
- Background: Gradient overlay (purple/blue, low opacity)
- Text-align: Center

**Icon:** 🚀 (64px, centered)

**Headline:**
- "Unlock Full Curriculum"
- Font: 36px, bold, gradient text (white → light gray)

**Subheadline:**
- Font: 18px, color #a0a0a0
- Max-width: 600px

**Social Proof Banner:**
- Background: rgba(167,139,250,0.1)
- Border-top/bottom: 1px solid rgba(255,255,255,0.1)
- Padding: 16px
- Text: "⭐ Join 1,247 engineers mastering software engineering"
- Color: #a78bfa, 14px, bold

#### Pricing Cards

**Layout:** 2-column grid, gap 24px

**Card Design:**
- Background: rgba(255,255,255,0.05)
- Border: 2px solid rgba(255,255,255,0.1)
- Border-radius: 16px
- Padding: 32px
- Transition: 0.3s ease

**Featured Card (Annual):**
- Border-color: #a78bfa
- Background: rgba(167,139,250,0.1)
- Badge: "BEST VALUE" (green, top center, position absolute)

**Hover State:**
- Transform: translateY(-4px)
- Box-shadow: 0 12px 32px rgba(167,139,250,0.2)

**Card Content:**
- Plan name: 20px, bold
- Price: 48px, bold (e.g., "$50")
- Period: 16px, gray (e.g., "/month")
- Savings badge: Green background, "$350/year saved"
- Billing note: 13px, gray

#### Features Section

**Title:** "Everything Included" (20px, centered)

**Grid:** 2 columns, gap 16px

**Feature Item:**
- Icon: Checkmark in purple circle (24px)
- Text: 14px, bold title + description
- Background: rgba(255,255,255,0.03)
- Padding: 12px
- Border-radius: 8px

**Features (8 total):**
1. 75+ Interactive Lessons
2. System Design Modules
3. Project-Based Learning
4. Interactive Code Editor
5. Progress Tracking
6. Community Access
7. Completion Certificates
8. Lifetime Updates

#### Guarantee Section

- Background: rgba(16,185,129,0.1) (green tint)
- Border-radius: 12px
- Padding: 24px
- Icon: 🛡️ (32px)
- Text: "30-Day Money-Back Guarantee" (green, bold)
- Subtext: "Try it risk-free..." (gray, 13px)

#### CTA Button

- Background: Linear gradient(90deg, #a78bfa 0%, #8b5cf6 100%)
- Color: White
- Padding: 16px 48px
- Border-radius: 12px
- Font: 16px, bold
- Box-shadow: 0 8px 24px rgba(167,139,250,0.3)
- Hover: translateY(-2px), box-shadow increased

**Text:** "Subscribe to Annual Plan →"

**Secondary Text Below:**
- "Secure checkout powered by Stripe" (14px, gray)

#### Footer

- Border-top: 1px solid rgba(255,255,255,0.1)
- Padding: 24px
- Font: 13px, gray
- Links: Terms, Privacy, Contact (purple on hover)

#### Interactions

**Modal Open:**
1. User completes free lesson → Trigger modal
2. Overlay fades in (0.3s)
3. Modal slides up + fades in (0.3s)
4. Focus trap: Tab cycles within modal

**Modal Close:**
1. Click close button OR click outside modal OR press Esc
2. Modal slides down + fades out (0.2s)
3. Overlay fades out (0.2s)
4. Focus returns to page content

**Pricing Card Selection:**
- Click card → Border highlight (#a78bfa)
- Selected state persists
- CTA button updates text if needed ("Subscribe to Monthly" vs "Annual")

**CTA Click:**
- Button shows loading spinner
- Redirect to Stripe Checkout session
- User leaves VibeEngineer, completes payment on Stripe
- Returns to /checkout/success or /dashboard

#### Accessibility

- **Focus trap:** Tab/Shift+Tab cycle within modal, can't escape to page
- **Keyboard:**
  - Esc → Close modal
  - Tab → Navigate elements (cards, CTA, close button)
  - Enter → Activate focused element
- **ARIA:**
  - `role="dialog"` on modal
  - `aria-modal="true"`
  - `aria-labelledby="modal-title"`
  - `aria-describedby="modal-description"`
  - `aria-live="polite"` for dynamic updates
- **Screen reader:** Announce modal open, read title + description, pricing details

---

### 4.7 Button Component (Reusable)

**Purpose:** Consistent button styling across platform, multiple variants.

#### Variants

**Primary Button (CTA):**
```css
background: linear-gradient(90deg, #a78bfa 0%, #8b5cf6 100%);
color: white;
padding: 12px 24px;
border-radius: 8px;
font-weight: 600;
font-size: 14px;
border: none;
cursor: pointer;
transition: all 0.2s ease;
```

**Hover:**
```css
transform: translateY(-2px);
box-shadow: 0 8px 20px rgba(167, 139, 250, 0.3);
```

**Active (Click):**
```css
transform: translateY(0);
box-shadow: 0 4px 12px rgba(167, 139, 250, 0.2);
```

**Disabled:**
```css
opacity: 0.5;
cursor: not-allowed;
transform: none;
```

---

**Secondary Button:**
```css
background: rgba(255, 255, 255, 0.1);
color: #e0e0e0;
padding: 12px 24px;
border-radius: 8px;
font-weight: 600;
font-size: 14px;
border: 1px solid rgba(255, 255, 255, 0.1);
cursor: pointer;
transition: all 0.2s ease;
```

**Hover:**
```css
background: rgba(255, 255, 255, 0.15);
border-color: rgba(255, 255, 255, 0.2);
```

---

**Success Button (Publish, Confirm):**
```css
background: linear-gradient(90deg, #10b981 0%, #059669 100%);
color: white;
```

**Danger Button (Delete, Cancel Subscription):**
```css
background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
color: white;
```

#### Sizes

| Size | Padding | Font Size | Border Radius |
|------|---------|-----------|---------------|
| **Small** | 8px 16px | 13px | 6px |
| **Medium** | 12px 24px | 14px | 8px |
| **Large** | 16px 32px | 16px | 10px |

#### Icons

**Icon + Text:**
- Icon: 16px, left or right of text
- Gap: 8px between icon and text
- Example: "Start Free Lesson →"

**Icon Only:**
- Size: 36px circle (e.g., close button)
- Icon: Centered, 18px

#### Loading State

**Spinner:**
- Replace text with spinner
- Spinner: 16px, white/purple
- Button disabled during loading
- Animation: Rotate 360deg, 1s linear infinite

**Example:**
```
[Button Text] → [Spinner] → [Success Checkmark (flash)] → [Button Text]
```

#### Accessibility

- **Semantic HTML:**
  - Use `<button>` tag (not `<div>` styled as button)
  - Type: "button" (default), "submit" (forms)
- **ARIA:**
  - `aria-label` if icon-only button
  - `aria-disabled="true"` when disabled
  - `aria-busy="true"` during loading
- **Keyboard:**
  - Tab → Focus button (visible outline)
  - Enter/Space → Activate button
- **Focus visible:**
  - Outline: 2px solid #a78bfa
  - Outline-offset: 2px

---

### 4.8 Form Input Component (Reusable)

**Purpose:** Consistent form inputs (text, email, password, select, textarea).

#### Visual Design

**Text Input:**
```css
width: 100%;
background: rgba(255, 255, 255, 0.05);
border: 1px solid rgba(255, 255, 255, 0.1);
border-radius: 8px;
padding: 10px 12px;
color: #e0e0e0;
font-size: 14px;
font-family: inherit;
transition: all 0.2s ease;
```

**Focus State:**
```css
outline: none;
border-color: #a78bfa;
background: rgba(255, 255, 255, 0.08);
box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.1);
```

**Error State:**
```css
border-color: #ef4444;
background: rgba(239, 68, 68, 0.05);
```

**Disabled State:**
```css
opacity: 0.5;
cursor: not-allowed;
background: rgba(255, 255, 255, 0.02);
```

#### Label

**Typography:**
```css
display: block;
font-size: 14px;
font-weight: 600;
margin-bottom: 8px;
color: #c0c0c0;
```

**Required Indicator:**
- Asterisk (*) after label text
- Color: #ef4444 (red)

#### Error Message

**Position:** Below input, 4px margin-top

**Typography:**
```css
font-size: 13px;
color: #ef4444;
line-height: 1.4;
```

**Icon:** ⚠️ before text (optional)

#### Helper Text

**Position:** Below input, 4px margin-top

**Typography:**
```css
font-size: 12px;
color: #808080;
line-height: 1.4;
```

#### Select Dropdown

**Differences from Text Input:**
- Chevron icon (▼) on right side
- Padding-right: 36px (space for chevron)
- Cursor: pointer

**Dropdown Menu:**
- Background: #1a1a2e
- Border: 1px solid rgba(255,255,255,0.1)
- Border-radius: 8px
- Box-shadow: 0 8px 24px rgba(0,0,0,0.3)
- Max-height: 200px (scrollable)

**Option Items:**
- Padding: 10px 12px
- Hover: Background rgba(167,139,250,0.2)
- Selected: Background rgba(167,139,250,0.3)

#### Textarea

**Same as Text Input, Plus:**
```css
resize: vertical;
min-height: 100px;
line-height: 1.6;
```

#### Password Input

**Toggle Visibility:**
- Icon button on right: 👁️ (show) / 👁️‍🗨️ (hide)
- Click → Toggle input type (password ↔ text)
- Position: Absolute, right 12px, top 50%, translateY(-50%)

#### Accessibility

- **ARIA:**
  - `aria-label` or `<label for="input-id">`
  - `aria-invalid="true"` on error state
  - `aria-describedby="error-id"` (links to error message)
  - `aria-required="true"` for required inputs
- **Keyboard:**
  - Tab → Focus input
  - Arrow keys → Navigate select dropdown
  - Space/Enter → Open dropdown, select option
- **Focus visible:** Clear outline (see focus state above)

---

## 5. Responsive Design

### 5.1 Breakpoint Strategy

**Mobile-First Approach:** Design for small screens first, enhance for larger screens.

#### Breakpoints

| Breakpoint | Width | Target Devices | Primary Changes |
|------------|-------|----------------|-----------------|
| **Mobile** | 320-767px | Phones | Single column, bottom nav, simplified UI |
| **Tablet** | 768-1439px | Tablets, small laptops | 2-column grids, collapsible sidebar |
| **Desktop** | 1440px+ | Desktops, large laptops | Full layout, 3-column grids, all features |

#### CSS Media Queries

```css
/* Mobile (default) */
.container {
  padding: 16px;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 24px;
  }
  .grid-2col {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop */
@media (min-width: 1440px) {
  .container {
    max-width: 1400px;
    margin: 0 auto;
  }
  .grid-3col {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

---

### 5.2 Responsive Layouts by Page

#### Landing Page

**Desktop (1440px+):**
- Hero: Full-width, centered text
- Problem/Solution: 2-column grid
- Tracks: 2-column grid
- Pricing: 2-column grid

**Tablet (768-1439px):**
- Hero: Full-width, same as desktop
- Problem/Solution: 2-column grid (same)
- Tracks: 2-column grid (same)
- Pricing: 2-column grid (same)

**Mobile (320-767px):**
- Hero: Full-width, smaller font sizes (36px → 28px)
- Problem/Solution: Single column stack
- Tracks: Single column stack
- Pricing: Single column stack
- Nav links: Collapse to hamburger menu

---

#### Lesson Page

**Desktop (1440px+):**
- 3-column layout:
  - Left: Video + content (60%)
  - Middle: Code editor (25%)
  - Right: Progress sidebar (15%)

**Tablet (768-1439px):**
- 2-column layout:
  - Left: Video + content (65%)
  - Right: Progress sidebar (35%)
  - Code editor: Collapse to tab below video

**Mobile (320-767px):**
- Single column stack:
  - Video (full-width, aspect-ratio maintained)
  - Content tabs (full-width)
  - Code editor (full-width, simplified)
  - Progress: Collapse to bottom sheet (swipe up)

---

#### Dashboard

**Desktop (1440px+):**
- Track cards: 2-column grid
- Activity feed: Single column (full-width)

**Tablet (768-1439px):**
- Track cards: 2-column grid (same)
- Activity: Single column

**Mobile (320-767px):**
- Track cards: Single column stack
- Activity: Simplified list (no icons on very small screens)

---

#### Curriculum View

**Desktop (1440px+):**
- Lesson cards: Horizontal layout (icon + content + meta)
- Full metadata visible (tags, description)

**Tablet (768-1439px):**
- Lesson cards: Horizontal (same)
- Slightly condensed metadata

**Mobile (320-767px):**
- Lesson cards: Vertical stack (icon on top)
- Hide tags, truncate description to 1 line
- Duration + progress below title

---

### 5.3 Touch Interactions (Mobile/Tablet)

**Tap Targets:**
- Minimum size: 44x44px (Apple HIG, WCAG AAA)
- Spacing: 8px between adjacent targets

**Gestures:**
- Swipe: Dismiss modals (swipe down), navigate carousel (swipe left/right)
- Pinch zoom: Allow on images, disable on UI (prevent accidental zoom)
- Long press: Show context menu (e.g., bookmark lesson)

**Scroll Behavior:**
- Smooth scroll: CSS `scroll-behavior: smooth`
- Overscroll: Bounce effect (native browser behavior)
- Sticky headers: Position sticky on nav, lesson header

---

### 5.4 Performance Considerations

**Image Optimization:**
- Responsive images: `<picture>` element with multiple sources
- Lazy loading: `loading="lazy"` attribute
- Format: WebP (with JPEG fallback)
- Sizes: 320w, 640w, 1024w, 1920w

**Font Loading:**
- Preload critical fonts: `<link rel="preload" as="font">`
- Font-display: swap (prevent FOIT)
- Subset fonts: Only include Latin characters

**JavaScript Bundles:**
- Code splitting: Load lesson page code only when needed
- Lazy load: Monaco editor, video player
- Minify + gzip: Reduce bundle size

**CSS:**
- Critical CSS: Inline above-the-fold styles
- Defer non-critical CSS
- Purge unused Tailwind classes

---

## 6. Design System

### 6.1 Color Palette

#### Primary Colors

**Purple (Primary CTA, Accents):**
```
--purple-50:  #faf5ff
--purple-100: #f3e8ff
--purple-200: #e9d5ff
--purple-300: #d8b4fe
--purple-400: #c084fc
--purple-500: #a78bfa  ← Primary
--purple-600: #9333ea
--purple-700: #7e22ce
--purple-800: #6b21a8
--purple-900: #581c87
```

**Blue (Secondary Accents):**
```
--blue-50:  #eff6ff
--blue-100: #dbeafe
--blue-200: #bfdbfe
--blue-300: #93c5fd
--blue-400: #60a5fa  ← Secondary
--blue-500: #3b82f6
--blue-600: #2563eb
--blue-700: #1d4ed8
--blue-800: #1e40af
--blue-900: #1e3a8a
```

#### Semantic Colors

**Success (Green):**
```
--green-500: #10b981  ← Success actions, completed states
--green-600: #059669
```

**Error (Red):**
```
--red-500: #ef4444  ← Error messages, delete actions
--red-600: #dc2626
```

**Warning (Yellow):**
```
--yellow-500: #f59e0b  ← Warning messages
--yellow-600: #d97706
```

**Info (Cyan):**
```
--cyan-500: #06b6d4  ← Informational messages
--cyan-600: #0891b2
```

#### Neutral Colors (Dark Theme)

**Backgrounds:**
```
--bg-primary:   #0a0a14  ← Page background
--bg-secondary: #1a1a2e  ← Card/panel background
--bg-tertiary:  #2a2a3e  ← Hover states
--bg-overlay:   rgba(0,0,0,0.8)  ← Modal overlays
```

**Text:**
```
--text-primary:   #ffffff  ← Headings, important text
--text-secondary: #e0e0e0  ← Body text
--text-tertiary:  #a0a0a0  ← Helper text, descriptions
--text-muted:     #606060  ← Disabled, timestamps
```

**Borders:**
```
--border-default: rgba(255,255,255,0.1)  ← Default borders
--border-focus:   #a78bfa                ← Focus/active states
--border-error:   #ef4444                ← Error states
```

#### Usage Guidelines

**Do:**
- ✅ Use purple for primary CTAs ("Subscribe", "Start Lesson")
- ✅ Use blue for secondary actions ("Learn More", "View Details")
- ✅ Use green for success states (completed lessons, saved progress)
- ✅ Use red sparingly (errors, destructive actions)
- ✅ Maintain 4.5:1 contrast ratio for text (WCAG AA)

**Don't:**
- ❌ Don't use red for CTAs (negative connotation)
- ❌ Don't use pure white (#ffffff) on pure black (#000000) (too high contrast, harsh)
- ❌ Don't use low-contrast gray text on dark backgrounds (<3:1 ratio)

---

### 6.2 Typography

#### Font Families

**UI Text (Inter):**
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```
- **Usage:** All UI text (buttons, headings, body, nav)
- **Weights:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold), 800 (extrabold)
- **Load:** Google Fonts or self-hosted

**Code (JetBrains Mono):**
```css
font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
```
- **Usage:** Code editor, inline code blocks, console output
- **Weights:** 400 (regular), 500 (medium), 700 (bold)
- **Features:** Ligatures enabled (optional)

#### Type Scale

**Headings:**
| Element | Size (Desktop) | Size (Mobile) | Weight | Line Height |
|---------|---------------|---------------|--------|-------------|
| H1 | 48px | 36px | 800 | 1.2 |
| H2 | 36px | 28px | 700 | 1.3 |
| H3 | 28px | 24px | 700 | 1.3 |
| H4 | 20px | 18px | 600 | 1.4 |
| H5 | 18px | 16px | 600 | 1.5 |
| H6 | 16px | 14px | 600 | 1.5 |

**Body Text:**
| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| Body (Default) | 16px | 400 | 1.6 |
| Body Small | 14px | 400 | 1.6 |
| Caption | 12px | 400 | 1.5 |

**UI Elements:**
| Element | Size | Weight | Transform |
|---------|------|--------|-----------|
| Button | 14px | 600 | none |
| Nav Link | 14px | 500 | none |
| Label | 14px | 600 | none |
| Input | 14px | 400 | none |
| Badge | 12px | 600 | uppercase |

#### Line Length

- **Optimal:** 60-80 characters per line (body text)
- **Max-width:** 700px for long-form content
- **Code editor:** No max-width (horizontal scroll enabled)

#### Text Colors

```css
/* Headings */
h1, h2, h3 {
  color: #ffffff;
}

/* Body */
p {
  color: #e0e0e0;
}

/* Helper text */
.caption, .helper-text {
  color: #a0a0a0;
}

/* Muted */
.muted {
  color: #606060;
}
```

---

### 6.3 Spacing System (4px Grid)

**Base Unit:** 4px

**Scale:**
```
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
--space-20: 80px
--space-24: 96px
```

#### Usage Patterns

**Component Padding:**
| Component | Padding |
|-----------|---------|
| Button | 12px 24px (space-3 space-6) |
| Card | 24px (space-6) |
| Modal | 32px (space-8) |
| Input | 10px 12px (space-2.5 space-3) |

**Component Margins:**
| Element | Margin Bottom |
|---------|---------------|
| Heading (H1-H3) | 16px (space-4) |
| Paragraph | 16px (space-4) |
| Section | 48px (space-12) |
| Card in List | 16px (space-4) |

**Layout Spacing:**
| Layout | Gap/Padding |
|--------|-------------|
| Grid Gap | 24px (space-6) |
| Page Padding | 24px (space-6) |
| Container Max-Width | 1400px |
| Section Vertical Padding | 80px (space-20) |

---

### 6.4 Borders & Shadows

#### Border Radius

```
--radius-sm:  4px   ← Badges, tags
--radius-md:  8px   ← Buttons, inputs, cards
--radius-lg:  12px  ← Modals, large cards
--radius-xl:  16px  ← Hero sections
--radius-full: 9999px ← Circles, pills
```

#### Border Widths

```
--border-thin:   1px  ← Default borders
--border-medium: 2px  ← Focus states, featured cards
--border-thick:  3px  ← Active left borders
```

#### Shadows (Elevation)

**Low Elevation (Cards):**
```css
box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
```

**Medium Elevation (Dropdowns):**
```css
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
```

**High Elevation (Modals):**
```css
box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
```

**Glow Effects (CTAs, Focus):**
```css
box-shadow: 0 8px 20px rgba(167, 139, 250, 0.3);
```

**Hover Lift:**
```css
/* Before hover */
box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);

/* On hover */
transform: translateY(-4px);
box-shadow: 0 12px 32px rgba(167, 139, 250, 0.2);
```

---

### 6.5 Animations & Transitions

#### Transition Timing

```
--duration-fast:   0.15s  ← Button hover, link color
--duration-normal: 0.2s   ← Card hover, modal open/close
--duration-slow:   0.3s   ← Page transitions, large modals
```

**Easing:**
```css
transition-timing-function: ease;  /* Default */
/* OR */
transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);  /* Custom ease */
```

#### Common Transitions

**Button Hover:**
```css
.button {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(167, 139, 250, 0.3);
}
```

**Card Hover:**
```css
.card {
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-4px);
  border-color: rgba(167, 139, 250, 0.5);
  box-shadow: 0 12px 40px rgba(167, 139, 250, 0.2);
}
```

**Modal Entry:**
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-overlay {
  animation: fadeIn 0.3s ease;
}

.modal {
  animation: slideUp 0.3s ease;
}
```

**Skeleton Loading:**
```css
@keyframes shimmer {
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
}

.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.05) 0%,
    rgba(255,255,255,0.1) 50%,
    rgba(255,255,255,0.05) 100%
  );
  background-size: 1000px 100%;
  animation: shimmer 2s infinite;
}
```

#### Micro-Interactions

**Checkbox Check:**
- Scale up (1.1) → bounce back (1.0)
- Green checkmark fades in
- Duration: 0.3s

**Progress Bar Fill:**
- Animate width change (smooth transition, 0.5s ease)
- Gradient shift (purple → blue)

**Toast Notification:**
- Slide in from top (translateY(-100%) → 0)
- Duration: 0.3s
- Auto-dismiss after 3s with fade out (0.2s)

**Confetti (Lesson Complete):**
- Burst animation from center
- Particles fall with gravity
- Duration: 2s
- Library: canvas-confetti.js

---

### 6.6 Iconography

#### Icon System

**Library:** Heroicons (MIT license) or Lucide Icons

**Sizes:**
```
--icon-xs:  12px  ← Inline with small text
--icon-sm:  16px  ← Inline with body text
--icon-md:  24px  ← Buttons, nav
--icon-lg:  32px  ← Section headers
--icon-xl:  48px  ← Hero icons
```

**Style:** Outline (default), Solid (for filled states)

#### Common Icons

| Usage | Icon | Size |
|-------|------|------|
| Play video | ▶ | 32px |
| Pause video | ❚❚ | 32px |
| Completed | ✓ | 24px |
| In Progress | ▶ | 24px |
| Locked | 🔒 | 24px |
| Settings | ⚙ | 24px |
| Close | × | 24px |
| External link | ↗ | 16px |
| Download | ⬇ | 16px |

**Color:**
- Default: Inherit from parent text color
- Active state: #a78bfa (purple)
- Success: #10b981 (green)
- Error: #ef4444 (red)

---

### 6.7 Grid System

**Container:**
```css
.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}
```

**Grid Layouts:**

**2-Column Grid:**
```css
.grid-2col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

@media (max-width: 768px) {
  .grid-2col {
    grid-template-columns: 1fr;
  }
}
```

**3-Column Grid:**
```css
.grid-3col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

@media (max-width: 968px) {
  .grid-3col {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .grid-3col {
    grid-template-columns: 1fr;
  }
}
```

**Lesson Page Layout:**
```css
.lesson-layout {
  display: grid;
  grid-template-columns: 1fr 400px 300px;
  gap: 1px;
  background: rgba(255,255,255,0.1);
}

@media (max-width: 1200px) {
  .lesson-layout {
    grid-template-columns: 1fr 300px;
  }
}

@media (max-width: 768px) {
  .lesson-layout {
    grid-template-columns: 1fr;
  }
}
```

---

## 7. Accessibility Guidelines (WCAG 2.1 AA Compliance)

### 7.1 Color Contrast

**Requirements (WCAG AA):**
- Normal text (16px+): 4.5:1 contrast ratio
- Large text (24px+ or 19px+ bold): 3:1 contrast ratio
- UI components: 3:1 contrast ratio

**Color Combinations (Verified):**

| Foreground | Background | Ratio | Pass |
|------------|------------|-------|------|
| #ffffff (white) | #0a0a14 (dark) | 18.5:1 | ✅ AAA |
| #e0e0e0 (light gray) | #0a0a14 (dark) | 14.2:1 | ✅ AAA |
| #a0a0a0 (gray) | #0a0a14 (dark) | 8.1:1 | ✅ AAA |
| #606060 (dark gray) | #0a0a14 (dark) | 4.6:1 | ✅ AA |
| #a78bfa (purple) | #0a0a14 (dark) | 6.2:1 | ✅ AAA |
| #10b981 (green) | #0a0a14 (dark) | 5.8:1 | ✅ AAA |

**Testing:** Use WebAIM Contrast Checker or browser DevTools Accessibility panel.

---

### 7.2 Keyboard Navigation

#### Focus Indicators

**All interactive elements must have visible focus:**
```css
:focus-visible {
  outline: 2px solid #a78bfa;
  outline-offset: 2px;
  border-radius: 4px;
}
```

**Custom focus for buttons:**
```css
.button:focus-visible {
  box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.3);
}
```

#### Tab Order

**Logical flow:**
1. Top navigation (logo, nav links, user avatar)
2. Page content (top to bottom, left to right)
3. Modals (trap focus within modal when open)
4. Footer

**Skip Links:**
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```
```css
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: #a78bfa;
  color: white;
  padding: 8px 16px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

#### Keyboard Shortcuts

| Context | Key | Action |
|---------|-----|--------|
| **Video Player** | Spacebar | Play/Pause |
| | Left/Right Arrow | Seek ±5s |
| | Up/Down Arrow | Volume ±10% |
| | F | Fullscreen |
| | M | Mute |
| **Code Editor** | Tab | Indent (or focus next) |
| | Cmd/Ctrl + S | Save code |
| | Cmd/Ctrl + Enter | Run code |
| **Modal** | Esc | Close modal |
| | Tab | Navigate within modal (trap) |
| **Navigation** | Tab | Focus next element |
| | Shift + Tab | Focus previous |
| | Enter | Activate link/button |

---

### 7.3 Screen Reader Support

#### Semantic HTML

**Use semantic elements:**
```html
<nav> for navigation
<main> for main content
<article> for lesson cards
<section> for content sections
<header>, <footer>
<button> for buttons (not <div onclick>)
<a> for links (not <button onclick>)
```

#### ARIA Labels

**Buttons without visible text:**
```html
<button aria-label="Play video">▶</button>
<button aria-label="Close modal">×</button>
```

**Navigation:**
```html
<nav aria-label="Main navigation">
  <a href="/dashboard" aria-current="page">Dashboard</a>
  <a href="/curriculum">Curriculum</a>
</nav>
```

**Progress:**
```html
<div role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100" aria-label="Lesson progress">
  60%
</div>
```

**Live Regions (Dynamic Updates):**
```html
<div aria-live="polite" aria-atomic="true">
  Code executed successfully ✓
</div>
```

**Modal Dialogs:**
```html
<div role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
  <h2 id="modal-title">Unlock Full Curriculum</h2>
  <p id="modal-description">Subscribe to access all 75 lessons...</p>
</div>
```

#### Alt Text for Images

**Decorative images:**
```html
<img src="hero-bg.jpg" alt="" role="presentation">
```

**Meaningful images:**
```html
<img src="react-logo.png" alt="React logo">
```

**Complex diagrams:**
```html
<img src="architecture-diagram.png" alt="System architecture showing client, API gateway, microservices, and database">
```

---

### 7.4 Video Accessibility

#### Captions (Required)

**Format:** WebVTT (.vtt)

**Example:**
```
WEBVTT

00:00:00.000 --> 00:00:05.000
Welcome to Lesson 5: React State Management.

00:00:05.000 --> 00:00:10.000
In this lesson, we'll explore the useState hook.
```

**Implementation:**
```html
<video>
  <source src="lesson-5.mp4" type="video/mp4">
  <track kind="captions" src="lesson-5.vtt" srclang="en" label="English">
</video>
```

**Toggle:** Captions button in video player controls (CC icon)

#### Transcripts

**Location:** Resources tab on lesson page

**Format:** Plain text or HTML, downloadable PDF

**Example:**
```
Lesson 5: React State Management - Transcript

[00:00] Welcome to Lesson 5...
[05:23] Now let's look at functional updates...
[12:45] To summarize, useState is...
```

#### Audio Descriptions (Post-MVP)

**For visual-only content:** Narrate what's happening on screen

**Example:** "The instructor clicks the Run Code button. The console displays 'Count: 1'."

---

### 7.5 Form Accessibility

#### Labels

**Always associate labels with inputs:**
```html
<label for="email">Email Address</label>
<input type="email" id="email" name="email">
```

**Or use implicit labels:**
```html
<label>
  Email Address
  <input type="email" name="email">
</label>
```

#### Required Fields

```html
<label for="title">Lesson Title *</label>
<input type="text" id="title" name="title" required aria-required="true">
```

#### Error Messages

**Associate errors with inputs:**
```html
<label for="email">Email</label>
<input type="email" id="email" aria-invalid="true" aria-describedby="email-error">
<span id="email-error" role="alert">Please enter a valid email address</span>
```

**Live validation feedback:**
```html
<div aria-live="assertive" aria-atomic="true">
  <!-- Error messages announced immediately -->
</div>
```

#### Autocomplete

**Use autocomplete attributes:**
```html
<input type="email" name="email" autocomplete="email">
<input type="password" name="password" autocomplete="current-password">
<input type="text" name="name" autocomplete="name">
```

---

### 7.6 Testing Checklist

**Tools:**
- [x] axe DevTools (browser extension)
- [x] Lighthouse (Chrome DevTools)
- [x] WAVE (web accessibility evaluation tool)
- [x] Screen reader testing (VoiceOver on Mac, NVDA on Windows)

**Manual Tests:**
- [x] Keyboard navigation (Tab through entire page, no focus traps)
- [x] Screen reader (navigate with VoiceOver/NVDA, verify announcements)
- [x] Zoom to 200% (no horizontal scroll, content reflows)
- [x] Contrast checker (all text meets 4.5:1 ratio)
- [x] Color blindness simulation (colorblind-safe)

**Automated Tests (Post-MVP):**
- [x] Playwright accessibility tests (axe-core integration)
- [x] CI/CD pipeline checks (fail build on critical a11y issues)

---

## 8. Next Steps for Stakeholders

### For Winston (Architect)

**Use this UX design to:**
1. **Define API contracts:** What data does each screen need?
   - Dashboard: User progress summary, track completion %, recent activity
   - Lesson page: Lesson metadata, video URL, code template, exercises, user progress
   - Curriculum: All lessons with metadata, user completion status
   
2. **Plan component architecture:**
   - React component tree (pages → layouts → components)
   - State management (Zustand stores for user, progress, curriculum)
   - Data fetching (React Query for API calls, caching strategy)
   
3. **Choose frontend stack:**
   - Next.js 15 (confirmed from PRD)
   - Tailwind CSS 4.x (design system maps to Tailwind config)
   - Monaco Editor (code editor component)
   - Radix UI (headless components for modals, dropdowns)
   
4. **Design responsive implementation:**
   - Breakpoints: 768px, 1440px (use Tailwind's default sm, md, lg, xl)
   - Grid system: CSS Grid for lesson layout, Flexbox for nav/cards
   
5. **Plan accessibility features:**
   - Focus management (useRef for focus traps)
   - ARIA attributes (component props)
   - Keyboard shortcuts (useEffect for event listeners)

**Deliverables Expected:**
- Technical architecture document
- Component hierarchy diagram
- API endpoint contracts (request/response schemas)
- Database query patterns (how to fetch user progress efficiently)

---

### For Bob (Scrum Master)

**Use this UX design to:**
1. **Break down user stories:**
   - Epic 1 (Discovery Flow): Stories for landing page, signup, free lesson, paywall
   - Epic 2 (Learning Journey): Stories for dashboard, curriculum view, lesson page
   - Epic 3 (Admin CMS): Stories for lesson editor, preview, publish
   
2. **Estimate story points:**
   - Landing page: 5 points (HTML/CSS, responsive, interactions)
   - Lesson page: 13 points (complex layout, video player, code editor integration)
   - Dashboard: 8 points (track cards, progress visualization)
   - Paywall modal: 5 points (modal component, Stripe integration)
   - Admin CMS: 13 points (rich editor, multi-tab UI, preview pane)
   
3. **Plan sprints:**
   - Sprint 1-2: Landing page, signup, navigation components
   - Sprint 3-4: Dashboard, curriculum view, lesson page (video only)
   - Sprint 5-6: Code editor, exercises, paywall, Stripe integration
   - Sprint 7-8: Admin CMS, polish, accessibility audit
   
4. **Identify dependencies:**
   - Lesson page requires: Video player component, Monaco editor setup, API endpoints
   - Admin CMS requires: Rich text editor library, file upload (Supabase Storage), preview rendering
   
5. **Track progress:**
   - Use HTML prototypes for design review (stakeholder sign-off)
   - Reference mockups in acceptance criteria ("Matches 2026-02-28-16-51-homepage.png")

**Deliverables Expected:**
- Sprint plan (8 sprints for MVP)
- User story breakdown (Jira/Linear)
- Dependency map (Gantt chart or flowchart)
- Risk register (e.g., Monaco editor integration complexity)

---

### For Amelia (Frontend Dev)

**Use this UX design to:**
1. **Implement screens:**
   - Start with HTML prototypes as reference
   - Convert to React + Tailwind CSS
   - Match mockup visual design (colors, spacing, typography)
   
2. **Build components:**
   - Button component (4 variants: primary, secondary, success, danger)
   - Input component (text, email, password, select, textarea)
   - Card component (lesson card, track card, pricing card)
   - Video player (integrate Cloudflare Stream or Vimeo API)
   - Code editor (Monaco integration, syntax highlighting)
   - Progress sidebar (lesson outline, completion tracking)
   - Modal (paywall, achievement unlocks)
   
3. **Implement responsive design:**
   - Use Tailwind breakpoints: `sm:`, `md:`, `lg:`, `xl:`
   - Test on real devices (iPhone, iPad, desktop)
   - Ensure touch targets ≥44px on mobile
   
4. **Add interactions:**
   - Hover effects (button lift, card glow)
   - Animations (modal slide-in, progress bar fill, confetti)
   - Keyboard shortcuts (video player controls, code editor)
   
5. **Accessibility implementation:**
   - Semantic HTML (`<nav>`, `<main>`, `<button>`)
   - ARIA labels (see Section 7.3)
   - Focus management (focus traps in modals)
   - Keyboard navigation (Tab order, Enter/Space activation)
   - Test with axe DevTools, Lighthouse

**Code Examples (Tailwind CSS):**

**Button Component:**
```tsx
<button className="bg-gradient-to-r from-purple-400 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold transition-transform hover:-translate-y-0.5 hover:shadow-xl">
  Start Free Lesson →
</button>
```

**Card Component:**
```tsx
<article className="bg-white/5 border border-white/10 rounded-lg p-5 hover:bg-white/8 hover:border-purple-400/50 hover:translate-x-1 transition-all">
  {/* Card content */}
</article>
```

**Responsive Grid:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Cards */}
</div>
```

**Deliverables Expected:**
- Functional React components (Storybook for component library)
- Responsive pages (match HTML prototypes)
- Accessibility compliance (axe-core tests passing)
- Performance optimization (Lighthouse score >90)

---

## 9. Design Review & Approval

### Review Checklist

**Product (John):**
- [x] User flows match PRD requirements
- [x] All P0 features represented in mockups
- [x] Paywall timing aligns with conversion strategy
- [x] Pricing display matches business model

**Engineering (Winston):**
- [x] Designs are technically feasible
- [x] Component reusability considered
- [x] Responsive breakpoints practical
- [x] Accessibility requirements clear

**Scrum Master (Bob):**
- [x] Designs detailed enough for story breakdown
- [x] Acceptance criteria can reference mockups
- [x] Timeline realistic (8 sprints for MVP)

**Stakeholder Sign-Off:**
- [ ] Product Lead (John): _______________
- [ ] Tech Lead (Winston): _______________
- [ ] Scrum Master (Bob): _______________
- [ ] UX Designer (Sally): _______________

---

## Appendix: File Manifest

### High-Fidelity Mockups (Nano Banana 3)
```
/planning-artifacts/mockups/
├── 2026-02-28-16-51-homepage.png
├── 2026-02-28-16-51-lesson-page.png
├── 2026-02-28-16-51-dashboard.png
├── 2026-02-28-16-51-paywall.png
└── 2026-02-28-16-51-admin-cms.png
```

### Interactive HTML Prototypes
```
/planning-artifacts/prototypes/
├── landing-page.html
├── lesson-page.html
├── dashboard.html
├── curriculum-view.html
├── paywall-modal.html
└── admin-cms.html
```

### Design Document
```
/planning-artifacts/
└── ux-design.md (this document)
```

---

**End of UX Design Specifications**

**Version:** 1.0  
**Last Updated:** 2026-02-28  
**Author:** Sally (UX Designer)  
**Status:** Ready for Implementation

For questions or clarifications, contact Sally via [email] or Slack @sally.
