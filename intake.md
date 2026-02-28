# VibeEngineer — Product Brief

**Project ID:** vibe-engineer
**Date:** 2026-02-28
**Source:** Operator direct request
**Platform:** Web

---

## What It Does

VibeEngineer is an interactive, project-based curriculum platform that transforms vibe coders (those who can build things but lack formal software engineering foundations) into professional software engineers through deep, science-backed learning across full-stack and iOS development.

## Problem

Vibe coders can ship products but lack the formal engineering foundations needed for professional roles: system design, architecture patterns, scalability thinking, testing strategies, and advanced CS fundamentals. Existing bootcamps teach frameworks but skip the deep engineering principles. YouTube tutorials are scattered and shallow. University CS programs are 4-year commitments disconnected from real building. No platform exists that combines project-based learning with rigorous software engineering education from fundamentals through advanced topics (system design, architecture, distributed systems) while maintaining the builder mindset vibe coders already have.

## Target Users

**Primary:** Vibe coders (self-taught developers, bootcamp grads, product builders) aged 22-35 who can build working apps but want the engineering depth required for senior roles at top tech companies. They've shipped side projects, understand basic web/iOS development, but struggle with system design interviews, scalability questions, and architectural decisions.

**Secondary:** Career-switching professionals (lawyers, consultants, academics) who completed a bootcamp and want rigorous engineering education without returning to university.

## Core Features (MVP)

### Curriculum Structure
- **Two tracks:** Full-stack (JavaScript/TypeScript ecosystem) and iOS (Swift/SwiftUI)
- **Project-based learning:** Every concept taught through building real production-quality applications
- **Learning science foundation:** Spaced repetition, retrieval practice, interleaving, active recall integrated into lesson design
- **Progressive complexity:** Start with fundamentals, build to system design, distributed systems, and advanced architecture

### Learning Experience
- **Interactive lessons:** Code playgrounds, live debugging exercises, architecture diagramming tools
- **Comprehensive coverage:**
  - Fundamentals: Data structures, algorithms, complexity analysis
  - Engineering practices: Testing (unit, integration, E2E), CI/CD, code review, documentation
  - Architecture: Design patterns, SOLID principles, clean architecture, DDD
  - System design: Scalability, caching, databases, distributed systems, microservices
  - Advanced topics: Concurrency, security, performance optimization, observability
- **Real-world projects:** Build complete applications (SaaS product, mobile app, API service) with production-quality code
- **Progress tracking:** Skill assessments, completion metrics, mastery indicators

### Content Delivery
- **One free preview lesson** — Full lesson experience (45-60 min) showcasing teaching quality and interactivity
- **Paywall after preview:** $50/month or $250/year (paid upfront, 58% discount)
- **Self-paced:** No cohorts, learn on your own schedule
- **Certification:** Completion certificates for both tracks

### Technical Implementation
- **Interactive code editors:** Monaco (VS Code editor) with syntax highlighting, linting, auto-complete
- **Live preview:** Real-time execution environment for web code, iOS simulator integration for SwiftUI
- **Progress persistence:** Save code, bookmark lessons, track completion across devices
- **Video + text + code:** Multi-modal learning (video explanations, written references, runnable code examples)

## Business Model

**Freemium:**
- Free tier: 1 complete lesson (full experience, no feature restrictions)
- Premium: $50/month or $250/year (full access to both tracks)

**Revenue target:**
- Year 1: 500 paying users × $300 avg (mix of monthly/annual) = **$150K ARR**
- Year 2: 2,000 users × $300 = **$600K ARR**
- Year 3: 5,000 users × $300 = **$1.5M ARR**

**Customer acquisition:**
- SEO: "vibe coder to software engineer", "self-taught developer curriculum", "system design course"
- Content marketing: Blog posts on engineering fundamentals, YouTube tutorials driving to platform
- Community: Discord/Slack for learners, free tier as funnel
- Partnerships: Bootcamp affiliates (upsell their grads to advanced content)

## Tech Stack

**Platform:** Web (Next.js + Supabase)
**Frontend:** Next.js 15, React, TypeScript, Tailwind CSS
**Code editor:** Monaco Editor (VS Code in browser)
**Code execution:** Sandboxed environments (Web Containers for JS, cloud VMs for backend code)
**Backend:** Supabase (Postgres, auth, storage)
**Payments:** Stripe (subscriptions, annual pricing)
**Video hosting:** Cloudflare Stream or Vimeo (DRM for content protection)
**Analytics:** PostHog (product analytics, A/B testing)
**Deployment:** Vercel

## Curriculum Outline (MVP Scope)

### Full-Stack Track (40 lessons, ~80 hours)
**Module 1: Foundations (10 lessons)**
- JavaScript fundamentals, TypeScript deep dive
- Data structures & algorithms (practical focus)
- Complexity analysis, Big-O notation
- Project: Build a CLI tool with proper error handling, testing, documentation

**Module 2: Web Engineering (12 lessons)**
- React architecture, state management (Zustand, React Query)
- Next.js patterns (SSR, SSG, ISR, server actions)
- Database design, Postgres, Drizzle ORM
- Authentication, authorization, security best practices
- Project: Build a full-stack SaaS app (user auth, CRUD, payments)

**Module 3: Engineering Practices (8 lessons)**
- Testing: Unit (Vitest), integration, E2E (Playwright)
- CI/CD pipelines, GitHub Actions, deployment strategies
- Code review, documentation, technical writing
- Observability: Logging, monitoring, error tracking
- Project: Add full test coverage + CI/CD to SaaS project

**Module 4: System Design & Architecture (10 lessons)**
- Design patterns (factory, singleton, observer, strategy)
- Clean architecture, dependency injection, SOLID principles
- Scalability fundamentals: caching (Redis), load balancing, CDNs
- Database scaling: Indexing, replication, sharding
- Microservices vs monolith, API design (REST, GraphQL, tRPC)
- Distributed systems: CAP theorem, eventual consistency
- Project: Design and implement a scalable API service with caching, background jobs, rate limiting

### iOS Track (35 lessons, ~70 hours)
**Module 1: Swift & iOS Foundations (8 lessons)**
- Swift fundamentals, value vs reference types, memory management
- SwiftUI architecture, state management, data flow
- Xcode productivity, debugging, instruments
- Project: Build a multi-screen iOS app with navigation, forms, persistence

**Module 2: iOS Engineering (10 lessons)**
- Core Data vs SwiftData, local persistence strategies
- Networking, URLSession, async/await, Combine
- StoreKit 2 (subscriptions, in-app purchases)
- Push notifications, background tasks
- Project: Build a production iOS app with backend integration, payments

**Module 3: Advanced iOS (8 lessons)**
- MVVM, TCA (The Composable Architecture), clean architecture in iOS
- Testing: Unit (XCTest), UI (XCUITest), snapshot testing
- Performance optimization, memory profiling, SwiftUI performance
- Accessibility, localization, App Store guidelines
- Project: Refactor previous app with MVVM, add full test coverage

**Module 4: System Design for Mobile (9 lessons)**
- Offline-first architecture, sync strategies
- Scalable backend design for mobile apps (Supabase, Firebase patterns)
- Security: Keychain, certificate pinning, secure storage
- App architecture at scale: modularization, dependency management
- CI/CD for iOS: Fastlane, TestFlight automation
- Project: Build a production-ready mobile app with offline support, backend sync, CI/CD

## Differentiation

**vs Bootcamps:** Bootcamps teach frameworks, we teach engineering. System design, architecture, and CS fundamentals included, not skipped.

**vs YouTube:** Structured progression with projects. Not scattered tutorials, but a complete curriculum with measurable outcomes.

**vs University:** No 4-year commitment, no fluff. Pure engineering education for builders who already code.

**vs Udemy/Coursera:** Interactive code execution, not just videos. Project-based, not lecture-based. Engineering depth, not surface frameworks.

## Platform & Scope

**Platform:** Web
**Estimated stories:** 60-80
**Story breakdown:**
- Curriculum content management (lessons, modules, tracks): 10 stories
- Interactive code editor integration (Monaco, execution sandboxes): 8 stories
- Video player + content delivery: 4 stories
- User progress tracking (completion, bookmarks, skill assessments): 6 stories
- Authentication & user management (Supabase): 4 stories
- Paywall & subscription management (Stripe, free lesson gating): 6 stories
- Full-stack track content (40 lessons × 2 hrs avg = 80 hrs content creation): Production phase, not dev stories
- iOS track content (35 lessons × 2 hrs avg = 70 hrs content creation): Production phase, not dev stories
- Admin CMS (lesson authoring, curriculum management): 8 stories
- SEO & marketing pages (landing, pricing, about): 4 stories
- Community features (discussion forums, Discord integration): 4 stories
- Analytics & A/B testing (PostHog integration): 3 stories
- Mobile-responsive design & UX polish: 5 stories

**Content creation timeline:** Separate from platform build. MVP launches with 5 lessons per track (10 total), expand to full curriculum over 6 months.

## Notes

**Content moat:** Quality curriculum takes months to create. First-mover advantage in "vibe coder to engineer" positioning.

**Pricing validation:** $50/mo is standard for premium dev education (Frontend Masters $39/mo, Egghead $40/mo, Educative $17-59/mo). $250/yr offers strong value (5 months free).

**Churn mitigation:** Project-based learning creates investment (sunk cost). Completion tracking gamifies progress. Annual pricing locks in 12 months upfront.

**MVP scope:** Launch with 10 lessons (5 per track) to validate demand, then expand. Full 75-lesson curriculum is 6-month roadmap, not launch requirement.

**Competition:** Frontend Masters, Educative, Egghead, Codecademy Pro — none focus on vibe coder → engineer transformation with system design + architecture depth across both web and iOS.

---

**Revenue potential:** $600K ARR Year 2, $1.5M ARR Year 3 at realistic conversion (2-5K paying users). Educational content scales infinitely, high margin business.
