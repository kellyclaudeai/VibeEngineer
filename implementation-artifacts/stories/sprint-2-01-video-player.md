# Story: Video Player Component (Cloudflare Stream Integration)

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-02 (Database Schema)

---

## User Story

As a **student**,  
I want **to watch lesson videos with playback controls and progress tracking**,  
So that **I can learn at my own pace and resume where I left off**.

---

## Acceptance Criteria

**Functional:**
- [ ] Video player renders with Cloudflare Stream embed
- [ ] Playback controls: play/pause, seek, volume, fullscreen
- [ ] Progress tracking: Save timestamp every 5 seconds to database
- [ ] Resume playback: Load last saved timestamp on page load
- [ ] Completion detection: Mark lesson "watched" at 90% cumulative view time
- [ ] Keyboard shortcuts: Space (play/pause), Arrow keys (seek), F (fullscreen)
- [ ] Error handling: Show error message if video fails to load

**Non-functional:**
- [ ] Performance: Video loads in <3 seconds, seeks in <1 second
- [ ] Accessibility: Captions available (if uploaded), keyboard controls work
- [ ] Responsive: 16:9 aspect ratio maintained on all screen sizes

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Unit tests: Progress tracking logic
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Play video, seek, test resume playback
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Cloudflare Stream setup:**
   - Create Cloudflare Stream account (Business verification required)
   - Upload test video (or use Vimeo for local dev)
   - Get video ID and signed URL

2. **Generate signed video URL (DRM protection):**
   - File: `lib/cloudflare-stream.ts`
   ```typescript
   import jwt from 'jsonwebtoken'
   
   export function generateSignedVideoUrl(videoId: string, userId: string): string {
     const token = jwt.sign(
       { 
         sub: videoId,
         kid: process.env.CLOUDFLARE_STREAM_KEY_ID,
         exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour expiry
       },
       process.env.CLOUDFLARE_STREAM_SIGNING_KEY!,
       { algorithm: 'RS256' }
     )
     
     return `https://customer-${process.env.CLOUDFLARE_ACCOUNT_ID}.cloudflarestream.com/${videoId}/iframe?token=${token}`
   }
   ```

3. **Video player component:**
   - File: `components/lesson/video-player.tsx`
   ```tsx
   'use client'
   
   import { useEffect, useRef } from 'react'
   import { useLessonStore } from '@/stores/lesson-store'
   
   interface VideoPlayerProps {
     videoUrl: string
     lessonId: string
     initialTimestamp?: number
   }
   
   export function VideoPlayer({ videoUrl, lessonId, initialTimestamp = 0 }: VideoPlayerProps) {
     const iframeRef = useRef<HTMLIFrameElement>(null)
     const { updateTimestamp } = useLessonStore()
     
     useEffect(() => {
       const interval = setInterval(async () => {
         // Get current timestamp from Cloudflare Stream API
         const stream = Stream(iframeRef.current)
         const currentTime = await stream.currentTime
         const duration = await stream.duration
         const progress = (currentTime / duration) * 100
         
         // Save to database
         await fetch(`/api/progress/${lessonId}/video`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ timestamp: currentTime, progressPercent: progress })
         })
         
         updateTimestamp(currentTime)
       }, 5000) // Save every 5 seconds
       
       return () => clearInterval(interval)
     }, [lessonId])
     
     return (
       <div className="video-player-wrapper aspect-video bg-black rounded-lg overflow-hidden">
         <iframe
           ref={iframeRef}
           src={`${videoUrl}&preload=auto&startTime=${initialTimestamp}`}
           className="w-full h-full"
           allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
           allowFullScreen
         />
       </div>
     )
   }
   ```

4. **Progress tracking API:**
   - File: `app/api/progress/[lessonId]/video/route.ts`
   ```typescript
   export async function POST(
     request: NextRequest,
     { params }: { params: { lessonId: string } }
   ) {
     const user = await getUser(request)
     const { timestamp, progressPercent } = await request.json()
     
     const { error } = await supabase
       .from('user_progress')
       .upsert({
         user_id: user.id,
         lesson_id: params.lessonId,
         last_video_timestamp_seconds: Math.floor(timestamp),
         video_progress_percent: Math.floor(progressPercent),
         last_viewed_at: new Date().toISOString()
       })
     
     if (error) throw error
     
     return NextResponse.json({ success: true })
   }
   ```

**Files to create/modify:**
- `components/lesson/video-player.tsx`
- `lib/cloudflare-stream.ts`
- `app/api/progress/[lessonId]/video/route.ts`

**Third-party integrations:**
- Cloudflare Stream (video hosting, DRM, adaptive bitrate)
- `jsonwebtoken` npm package (signing URLs)

**Testing strategy:**
- **Unit tests:** Test progress tracking logic (timestamp saving)
- **Integration tests:** Test API endpoint `/api/progress/[lessonId]/video`
- **Manual tests:**
  1. Play video → Verify playback works
  2. Seek to 5:00 → Wait 5 seconds → Verify timestamp saved to DB
  3. Reload page → Verify video resumes from last timestamp
  4. Watch to 90% → Verify lesson marked as "watched"

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-lesson-page.png`  
**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
**Design specs:** UX Design Section 4.1 (Video Player Component)

---

## Risks & Mitigation

**Risk 1:** Cloudflare Stream account verification delay (1-3 days)  
**Mitigation:** Use Vimeo for local dev, switch to Cloudflare for production

**Risk 2:** Signed URLs expire mid-lesson (1-hour TTL)  
**Mitigation:** Refresh URL on client-side after 50 minutes (show toast: "Refreshing video...")

**Risk 3:** Progress tracking fails silently (network error)  
**Mitigation:** Retry logic (3 attempts), cache timestamp in localStorage as fallback

---

## Notes

- **Estimated time:** 8 hours
  - 2 hours: Cloudflare Stream setup, get test video
  - 3 hours: Video player component (playback, controls, progress tracking)
  - 2 hours: Progress tracking API endpoint
  - 1 hour: Testing (playback, resume, completion detection)

- **Cloudflare Stream costs:**
  - Storage: $5/1000 minutes stored
  - Delivery: $1/1000 minutes delivered
  - Estimated MVP cost: ~$50/month (10 lessons × 30 min each = 300 min storage, 1K views/month)

- **Fallback for MVP:** If Cloudflare delays, use Vimeo API (free tier: 500MB upload/week)

- **Next action:** Proceed to S2-02 (Code Editor Component)
