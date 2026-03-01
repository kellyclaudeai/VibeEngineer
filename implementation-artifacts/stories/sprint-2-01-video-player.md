# Story 2-01: Video Player Component

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (database schema, design system)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer learner**,  
I want to **watch video lessons with smooth playback and progress tracking**,  
So that **I can learn at my own pace and resume where I left off**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Video loads and plays** — User clicks play button, video starts within 2 seconds
- [ ] **Video controls work** — Play, pause, seek (scrub timeline), volume, mute, fullscreen
- [ ] **Keyboard shortcuts functional** — Space (play/pause), Arrow Left/Right (seek ±10s), Arrow Up/Down (volume), F (fullscreen), M (mute)
- [ ] **Progress auto-saves** — Video timestamp saved to database every 5 seconds (debounced)
- [ ] **Resume playback** — User returns to lesson, video starts at last saved timestamp
- [ ] **Cloudflare Stream integration** — Video URL from Cloudflare Stream API (or placeholder for testing)
- [ ] **Signed URLs** — Cloudflare Stream signed URLs (1-hour expiry, security requirement)
- [ ] **Error handling** — Video load failure shows user-friendly error message with retry button

### Non-Functional Requirements

- [ ] **Performance:** Video player initializes <2 seconds (lazy load if needed)
- [ ] **Performance:** Seeking is smooth (<500ms to jump to new timestamp)
- [ ] **Accessibility:** ARIA labels present (`aria-label="Play video"`, `role="button"`)
- [ ] **Accessibility:** Keyboard navigation works (tab to controls, space to play/pause)
- [ ] **Responsive:** Video player scales on mobile (16:9 aspect ratio maintained)
- [ ] **Responsive:** Controls visible on mobile (not hidden by player)
- [ ] **Responsive:** Fullscreen mode works on iOS (WebKit fullscreen API)

### Definition of Done

- [ ] Code written and tested locally (video plays on localhost:3000)
- [ ] React Query mutation implemented (`useUpdateVideoProgress()`)
- [ ] Design system colors used (control buttons, progress bar)
- [ ] Error boundary wraps video player component
- [ ] Loading state shows Skeleton UI while video initializes
- [ ] Manual QA completed (test on Chrome, Safari, iPhone)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Option 1: React Player (Recommended for MVP)**
```tsx
// Use react-player library (supports Cloudflare Stream, Vimeo, YouTube)
import ReactPlayer from 'react-player';

// app/components/VideoPlayer.tsx
export function VideoPlayer({ videoUrl, lessonId, onProgress }) {
  const updateProgress = useUpdateVideoProgress();
  
  const handleProgress = ({ playedSeconds }) => {
    // Debounce to save every 5 seconds
    updateProgress({ lessonId, timestamp: playedSeconds });
  };
  
  return (
    <ReactPlayer
      url={videoUrl}
      controls
      onProgress={handleProgress}
      progressInterval={5000} // Save every 5s
      config={{
        file: {
          attributes: {
            controlsList: 'nodownload', // Disable download (DRM)
          },
        },
      }}
    />
  );
}
```

**Option 2: Custom HTML5 Video Element (More Control)**
```tsx
// Custom implementation with <video> tag
export function VideoPlayer({ videoUrl, lessonId }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        videoRef.current?.paused 
          ? videoRef.current?.play() 
          : videoRef.current?.pause();
      }
      // Add more shortcuts (Arrow keys, F, M)
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  return (
    <video
      ref={videoRef}
      src={videoUrl}
      controls
      onTimeUpdate={(e) => {
        // Save progress every 5 seconds
        const currentTime = e.currentTarget.currentTime;
        // Debounce save logic here
      }}
    />
  );
}
```

**Recommended:** Use `react-player` for MVP (faster implementation), migrate to custom player in Sprint 3+ if needed for advanced features (DRM, analytics).

---

### Files to Create/Modify

**New Files:**
- `app/components/VideoPlayer.tsx` — Main video player component
- `app/hooks/useUpdateVideoProgress.ts` — React Query mutation for progress updates
- `app/hooks/useVideoProgress.ts` — React Query hook to fetch saved progress

**Modified Files:**
- `app/lessons/[slug]/page.tsx` — Integrate VideoPlayer component
- `lib/api/progress.ts` — Add `updateVideoProgress()` API function
- `app/api/progress/video/route.ts` — API route to save video progress

**Package Installations:**
```bash
npm install react-player
npm install --save-dev @types/react-player
```

---

### Cloudflare Stream Integration

**Setup Steps:**
1. Create Cloudflare Stream account (or use test account)
2. Upload test video (5-10 min lesson)
3. Get Stream video ID (e.g., `abc123def456`)
4. Generate signed URL (1-hour expiry for security)

**Signed URL Generation (Backend):**
```ts
// lib/cloudflare-stream.ts
import jwt from 'jsonwebtoken';

export function generateSignedUrl(videoId: string, expiresIn: number = 3600) {
  const token = jwt.sign(
    { sub: videoId, exp: Math.floor(Date.now() / 1000) + expiresIn },
    process.env.CLOUDFLARE_STREAM_SECRET!
  );
  return `https://customer-${process.env.CLOUDFLARE_ACCOUNT_ID}.cloudflarestream.com/${videoId}/manifest/video.m3u8?token=${token}`;
}
```

**Placeholder for Testing:**
If Cloudflare Stream not ready, use public Vimeo/YouTube URL:
```tsx
const testVideoUrl = "https://vimeo.com/148751763"; // Example
```

---

### Progress Tracking Implementation

**Database Update:**
```sql
-- user_progress table already exists (Sprint 1)
-- Update video_progress column (JSONB)
UPDATE user_progress
SET 
  video_progress = '{"timestamp": 145.5, "duration": 600}',
  last_accessed_at = NOW()
WHERE user_id = $1 AND lesson_id = $2;
```

**React Query Mutation:**
```ts
// app/hooks/useUpdateVideoProgress.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateVideoProgress } from '@/lib/api/progress';

export function useUpdateVideoProgress() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ lessonId, timestamp }: { lessonId: string; timestamp: number }) =>
      updateVideoProgress(lessonId, timestamp),
    onSuccess: (data, variables) => {
      // Optimistic update: Update cache immediately
      queryClient.setQueryData(['progress', variables.lessonId], (old: any) => ({
        ...old,
        video_progress: { timestamp: variables.timestamp },
      }));
    },
    // Save every 5 seconds (debounce in component)
  });
}
```

**Debouncing:**
```tsx
// In VideoPlayer component
const debouncedSave = useDebouncedCallback(
  (timestamp: number) => {
    updateProgress.mutate({ lessonId, timestamp });
  },
  5000 // Save every 5 seconds
);
```

---

### Testing Strategy

**Manual Testing Steps:**
1. **Basic Playback:**
   - Navigate to `/lessons/intro-to-nextjs`
   - Click play button → Video plays
   - Click pause button → Video pauses
   - Drag progress bar → Video seeks to new position

2. **Keyboard Shortcuts:**
   - Press `Space` → Video toggles play/pause
   - Press `Arrow Right` → Video seeks forward 10 seconds
   - Press `Arrow Left` → Video seeks backward 10 seconds
   - Press `F` → Video enters fullscreen mode
   - Press `M` → Video mutes/unmutes

3. **Progress Tracking:**
   - Watch video for 30 seconds
   - Refresh page → Video resumes at 30-second mark (not 0:00)
   - Watch for 60 seconds
   - Close tab, open new tab → Video resumes at 60-second mark

4. **Error Handling:**
   - Disconnect internet
   - Refresh page → Error message appears: "Failed to load video. Retry?"
   - Click retry → Video loads

5. **Mobile Testing:**
   - Open lesson on iPhone (Safari)
   - Video plays in portrait mode (16:9 aspect ratio)
   - Tap fullscreen → Video rotates to landscape
   - Controls visible (not hidden by player chrome)

**Edge Cases to Test:**
- Video URL is null/undefined → Show placeholder "Video not available"
- Video URL is invalid (404) → Show error message
- User has no progress saved → Video starts at 0:00
- User jumps to 99% complete → Progress saves correctly
- Multiple tabs open → Last-write-wins (no conflicts)

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/lesson-page.png`  
- Video player positioned in left column (desktop)
- 16:9 aspect ratio (standard video format)
- Controls visible at bottom (play, pause, seek bar, volume, fullscreen)
- Dark theme controls (matches VibeEngineer brand)

**Design Specs (from UX Design doc, Section 4.1):**
- **Video container:** `max-width: 800px`, `aspect-ratio: 16/9`
- **Progress bar color:** `#8B5CF6` (purple-500, brand color)
- **Control buttons:** `#FFFFFF` (white icons on dark background)
- **Hover state:** `#A78BFA` (purple-400, lighter shade)

**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
- Interactive demo of video player with controls
- Test keyboard shortcuts in prototype

---

## Risks & Mitigation

### Risk 1: Cloudflare Stream Integration Complex
**Impact:** High — Delays Story 2-01 by 1-2 days  
**Likelihood:** Medium — Cloudflare API has learning curve  
**Mitigation:**
- Use placeholder video URL (Vimeo/YouTube) for initial development
- Test with public video first, then migrate to Cloudflare Stream
- Reference Cloudflare Stream docs: https://developers.cloudflare.com/stream/
- Ask Winston (Architect) for help if blocked >4 hours

### Risk 2: Video Player Performance on Mobile
**Impact:** Medium — Poor user experience on iPhone/Android  
**Likelihood:** Low — React Player is battle-tested  
**Mitigation:**
- Test on real devices early (iPhone 12, Pixel 5)
- Use Chrome DevTools mobile emulator (throttle to 3G)
- Lazy load video player (don't load until user scrolls to video)
- Preload="metadata" (loads first frame, not full video)

### Risk 3: Progress Tracking Race Conditions
**Impact:** Medium — Progress overwrites (user loses place)  
**Likelihood:** Low — Rare edge case (multiple tabs)  
**Mitigation:**
- Use database transactions (`BEGIN ... COMMIT`)
- Last-write-wins strategy (timestamp determines winner)
- Add `updated_at` column to `user_progress` (optimistic locking)

### Risk 4: DRM/Download Protection Weak
**Impact:** Low (MVP, defer to Sprint 3+)  
**Likelihood:** High — Users can download video from DevTools  
**Mitigation:**
- Use `controlsList="nodownload"` attribute (hides download button)
- Defer advanced DRM (Cloudflare Stream encryption) to Sprint 3
- Watermark videos with user email (future: Sprint 4)

---

## Notes

### Open Questions
- **Q:** Do we need playback speed control (0.5x, 1x, 1.5x, 2x)?  
  **A:** Nice-to-have, defer to Sprint 3. MVP uses 1x only.

- **Q:** Do we need chapter markers (skip to Section 2.3)?  
  **A:** Yes, but defer to Sprint 3. MVP uses single progress bar.

- **Q:** Do we need subtitles/captions?  
  **A:** Yes (accessibility requirement), but defer to Sprint 3. MVP assumes videos have baked-in captions.

### Future Enhancements (Post-MVP)
- **Playback speed control** — 0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x
- **Chapter markers** — Jump to specific sections (e.g., "Introduction", "Setup", "Coding Demo")
- **Picture-in-picture** — Watch video while browsing other lessons
- **Keyboard shortcuts overlay** — Show keyboard shortcuts on hover (like YouTube)
- **Video quality selection** — Auto (adaptive), 1080p, 720p, 480p
- **Subtitles/captions** — Upload VTT files, toggle on/off
- **Watch party** — Synchronized viewing with other users (social feature)

### Design System Components to Use
- `Button` — Play/pause buttons
- `Slider` — Volume control, progress bar (if custom controls)
- `Tooltip` — Show keyboard shortcuts on hover
- `Skeleton` — Loading state while video initializes

### Related Stories
- **Story 2-04 (Lesson Page Layout):** Integrates VideoPlayer into 3-column layout
- **Story 2-07 (Progress Tracking API):** Backend API for saving progress
- **Story 3-03 (Paywall Gate):** Free users see 1 video, premium users see all

---

**Estimated Time:** 9-10 hours  
**Complexity:** High (Cloudflare API, progress tracking, keyboard shortcuts)  
**Confidence:** Medium (some unknowns with Cloudflare Stream)

**Ready to Start:** ✅ Yes (Sprint 1 complete, design system ready)  
**Blockers:** None (can use placeholder video if Cloudflare not ready)
