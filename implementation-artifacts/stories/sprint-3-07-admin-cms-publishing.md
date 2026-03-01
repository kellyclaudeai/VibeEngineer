# Story 3-07: Admin CMS - Publishing Workflow

**Sprint:** 3  
**Story Points:** 3  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-06 complete (Admin CMS lesson editor)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer instructor**,  
I want to **publish draft lessons to make them visible to students**,  
So that **I can control when lesson content goes live**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **"Publish" button visible** — Draft lessons show "Publish" button in lesson editor
- [ ] **Publish action** — Clicking "Publish" changes `status: 'draft'` → `status: 'published'`
- [ ] **Unpublish action** — Published lessons show "Unpublish" button → Reverts to draft
- [ ] **Status badge displayed** — Lesson list shows badge: "Draft" (gray) or "Published" (green)
- [ ] **Published lessons visible** — Only published lessons appear in student curriculum view
- [ ] **Draft lessons hidden** — Draft lessons only visible in admin panel
- [ ] **Confirmation modal** — Publish action shows confirmation: "Publish this lesson? It will be visible to all students."
- [ ] **Published timestamp** — Track `published_at` timestamp in database

### Non-Functional Requirements

- [ ] **Security:** Only instructors/admins can publish lessons (RLS enforced)
- [ ] **Performance:** Publish action completes <500ms
- [ ] **Validation:** Cannot publish lesson without required fields (title, track, module, video_url, content)
- [ ] **Error handling:** Show error toast if publish fails (e.g., missing required fields)
- [ ] **Accessibility:** Publish button has `aria-label="Publish this lesson"`
- [ ] **UX:** Show success toast after publish: "Lesson published successfully"

### Definition of Done

- [ ] Code written and tested locally (publish lesson, unpublish lesson)
- [ ] Publish/unpublish API routes implemented
- [ ] Validation logic added (required fields check)
- [ ] Confirmation modal styled (matches design system)
- [ ] Unit tests added for publish API
- [ ] Manual QA: Publish draft → Verify appears in student curriculum
- [ ] Manual QA: Unpublish → Verify hidden from student curriculum
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Add "Publish" Button to Lesson Editor:**
```typescript
// app/components/admin/LessonEditorForm.tsx
// Add to existing LessonEditorForm component

const [showPublishModal, setShowPublishModal] = useState(false);

const handlePublish = async () => {
  // Validate required fields
  const requiredFields = ['title', 'track_id', 'module_id', 'video_url', 'content'];
  const missingFields = requiredFields.filter((field) => !formData[field]);
  
  if (missingFields.length > 0) {
    toast({
      title: 'Validation Error',
      description: `Missing required fields: ${missingFields.join(', ')}`,
      variant: 'destructive',
    });
    return;
  }
  
  setShowPublishModal(true);
};

const confirmPublish = async () => {
  setIsSaving(true);
  
  try {
    const response = await fetch(`/api/admin/lessons/${lesson.id}/publish`, {
      method: 'POST',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to publish lesson');
    }
    
    toast({
      title: 'Success',
      description: 'Lesson published successfully',
    });
    
    router.push('/admin/lessons');
    
  } catch (error: any) {
    console.error('Publish error:', error);
    toast({
      title: 'Publish Error',
      description: error.message || 'Failed to publish lesson',
      variant: 'destructive',
    });
  } finally {
    setIsSaving(false);
    setShowPublishModal(false);
  }
};

// Add publish button to form
<div className="flex gap-4">
  <Button onClick={handleSave} disabled={isSaving}>
    Save Draft
  </Button>
  
  {lesson && lesson.status === 'draft' && (
    <Button
      onClick={handlePublish}
      disabled={isSaving}
      variant="default"
      aria-label="Publish this lesson"
    >
      Publish
    </Button>
  )}
  
  {lesson && lesson.status === 'published' && (
    <Button
      onClick={handleUnpublish}
      disabled={isSaving}
      variant="outline"
      aria-label="Unpublish this lesson"
    >
      Unpublish
    </Button>
  )}
</div>

// Add confirmation modal
<AlertDialog open={showPublishModal} onOpenChange={setShowPublishModal}>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Publish Lesson</AlertDialogTitle>
      <AlertDialogDescription>
        Are you sure you want to publish "{formData.title}"? It will be visible to all students.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={confirmPublish}>
        Publish
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

**2. Create Publish API Route:**
```typescript
// app/api/admin/lessons/[id]/publish/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Check user role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    
    if (!profile || !['instructor', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    // Get lesson
    const { data: lesson, error: fetchError } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', params.id)
      .single();
    
    if (fetchError || !lesson) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
    }
    
    // Validate required fields
    const requiredFields = ['title', 'module_id', 'video_url', 'content'];
    const missingFields = requiredFields.filter((field) => !lesson[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }
    
    // Publish lesson
    const { data, error } = await supabase
      .from('lessons')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('Publish lesson error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to publish lesson' },
      { status: 500 }
    );
  }
}
```

**3. Create Unpublish API Route:**
```typescript
// app/api/admin/lessons/[id]/unpublish/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Check user role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    
    if (!profile || !['instructor', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    // Unpublish lesson (revert to draft)
    const { data, error } = await supabase
      .from('lessons')
      .update({
        status: 'draft',
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('Unpublish lesson error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to unpublish lesson' },
      { status: 500 }
    );
  }
}
```

**4. Update Student Curriculum View to Filter Published Lessons:**
```typescript
// app/curriculum/page.tsx (Student view)
const { data: lessons } = await supabase
  .from('lessons')
  .select('*')
  .eq('status', 'published') // Only show published lessons
  .order('order_in_module', { ascending: true });
```

**5. Update Lesson Page to Check Published Status:**
```typescript
// app/lessons/[id]/page.tsx
const { data: lesson, error } = await supabase
  .from('lessons')
  .select('*')
  .eq('id', params.id)
  .single();

// If lesson is draft and user is not instructor/admin, redirect
if (lesson.status === 'draft' && !['instructor', 'admin'].includes(userRole)) {
  redirect('/curriculum');
}
```

---

### Database Schema Updates

**Add `published_at` column to `lessons` table:**
```sql
ALTER TABLE lessons
ADD COLUMN published_at TIMESTAMPTZ;

-- Create index for faster filtering
CREATE INDEX idx_lessons_status ON lessons(status);
```

**Update RLS Policies for Students:**
```sql
-- Students can only view published lessons
CREATE POLICY "Students can view published lessons"
  ON lessons FOR SELECT
  USING (
    status = 'published'
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('instructor', 'admin')
    )
  );
```

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/admin/lessons/publish.test.ts
import { POST } from '@/app/api/admin/lessons/[id]/publish/route';

describe('POST /api/admin/lessons/:id/publish', () => {
  it('returns 400 if required fields missing', async () => {
    // Mock lesson with missing video_url
    jest.spyOn(supabase.from('lessons'), 'select').mockResolvedValue({
      data: { id: 'lesson-1', title: 'Test', video_url: null },
      error: null,
    });
    
    const response = await POST({} as any, { params: { id: 'lesson-1' } });
    
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: expect.stringContaining('Missing required fields'),
    });
  });
  
  it('publishes lesson successfully', async () => {
    // Mock complete lesson
    jest.spyOn(supabase.from('lessons'), 'select').mockResolvedValue({
      data: {
        id: 'lesson-1',
        title: 'Test',
        module_id: 'module-1',
        video_url: 'abc123',
        content: 'Content',
      },
      error: null,
    });
    
    const response = await POST({} as any, { params: { id: 'lesson-1' } });
    
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.status).toBe('published');
    expect(data.published_at).toBeDefined();
  });
});
```

**Manual Testing:**
1. **Test publish workflow:**
   - Create draft lesson with all required fields
   - Click "Publish" → Confirm modal → Lesson published
   - Verify lesson appears in student curriculum view
   - Verify status badge shows "Published" (green)

2. **Test unpublish workflow:**
   - Open published lesson in editor
   - Click "Unpublish" → Lesson reverts to draft
   - Verify lesson hidden from student curriculum view
   - Verify status badge shows "Draft" (gray)

3. **Test validation:**
   - Create draft lesson, leave video_url empty
   - Click "Publish" → Error toast: "Missing required fields: video_url"

4. **Test student access:**
   - As student, navigate to `/lessons/[draft-lesson-id]` → Should redirect to curriculum
   - As student, navigate to `/lessons/[published-lesson-id]` → Should load

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/admin-publish-modal.png`  
**Design specs:**
- Publish button: Primary color (purple), right-aligned
- Unpublish button: Outline style, gray
- Confirmation modal: Centered, max-width 400px
- Status badges: Green (published), gray (draft)

**User Flow:**
1. Instructor creates draft lesson
2. Fills in all required fields (title, track, module, video, content)
3. Clicks "Publish" → Confirmation modal appears
4. Confirms publish → Lesson status changes to "published"
5. Lesson appears in student curriculum view immediately

---

## Risks & Mitigation

**Risk 1:** Accidental publish (instructor clicks button by mistake)  
**Mitigation:** Show confirmation modal before publishing. Instructor must confirm action.

**Risk 2:** Incomplete lesson published (missing exercises or broken video)  
**Mitigation:** Validate required fields before allowing publish. Add "Preview" button to check lesson before publishing.

**Risk 3:** Students see incomplete lesson (instructor publishes then realizes mistake)  
**Mitigation:** Allow unpublish action. Instructor can revert to draft quickly.

**Risk 4:** Published lesson URL shared, then unpublished (broken link)  
**Mitigation:** Show friendly error message: "This lesson is no longer available."

---

## Dependencies

**Blocked by:**
- Story 3-06 (Admin CMS: Lesson Editor) — Publishing workflow depends on editor structure

**Blocks:**
- Story 3-08 (Seed MVP Lessons) — Seeding script should publish lessons automatically

---

## Notes

- **Estimated time:** 3 hours (1h publish/unpublish routes, 1h confirmation modal, 1h testing)
- **Future enhancements (P1):**
  - Version history: Track all published versions
  - Scheduled publishing: Set `publish_at` timestamp for future date
  - Approval workflow: Draft → Review → Published (multi-step)
  - Publish notifications: Email students when new lesson published
- **Production considerations:**
  - Add analytics event: `lesson_published`, `lesson_unpublished`
  - Add admin dashboard: Show count of draft vs published lessons
  - Add "Publish All Drafts" bulk action
- **Next action:** Once Story 3-07 is complete, proceed to Story 3-08 (Seed MVP Lessons)

---

**Reference Documentation:**
- Supabase RLS: https://supabase.com/docs/guides/auth/row-level-security
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Radix UI Alert Dialog: https://www.radix-ui.com/docs/primitives/components/alert-dialog
