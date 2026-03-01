# Story 3-06: Admin CMS - Lesson Editor

**Sprint:** 3  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-05 complete (Admin CMS lesson list)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer instructor**,  
I want to **create and edit lesson content in a rich editor**,  
So that **I can author interactive coding lessons with video, markdown, code examples, and exercises**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Lesson editor accessible** — Navigate to `/admin/lessons/new` or `/admin/lessons/[id]` (edit mode)
- [ ] **Title input** — Text input for lesson title (required, max 100 characters)
- [ ] **Description textarea** — Textarea for lesson description (optional, max 500 characters)
- [ ] **Track selector** — Dropdown: Full-Stack, iOS (required)
- [ ] **Module selector** — Dropdown: Modules filtered by selected track (required)
- [ ] **Order input** — Number input for lesson order within module (auto-increment default)
- [ ] **Video URL input** — Text input for Cloudflare Stream video ID (e.g., `abc123xyz`)
- [ ] **Markdown editor** — Rich text editor for lesson content (supports headings, lists, code blocks, links)
- [ ] **Code template editor** — Monaco editor for starter code (JavaScript, TypeScript, Swift)
- [ ] **Exercise editor** — Form to add exercises (title, instructions, test cases)
- [ ] **Preview pane** — Split-screen preview showing student view (renders markdown, code, exercises)
- [ ] **Save draft button** — Saves lesson with `status: 'draft'` (does not publish)
- [ ] **Validation** — Show errors if required fields missing (title, track, module)
- [ ] **Auto-save** — Auto-save draft every 30 seconds (debounced)

### Non-Functional Requirements

- [ ] **Security:** Only instructors/admins can access editor (RLS enforced)
- [ ] **Performance:** Editor loads <2 seconds (lazy load Monaco)
- [ ] **Performance:** Auto-save completes <500ms
- [ ] **Accessibility:** All form inputs have labels and ARIA attributes
- [ ] **Responsive:** Editor works on desktop (1280px+), not required on mobile
- [ ] **UX:** Show loading spinner while saving
- [ ] **UX:** Show success toast after save ("Lesson saved as draft")

### Definition of Done

- [ ] Code written and tested locally (create lesson, edit lesson, save draft)
- [ ] Markdown editor integrated (use Tiptap or react-markdown)
- [ ] Monaco editor integrated for code template
- [ ] Preview pane renders markdown + code correctly
- [ ] Auto-save implemented with debounce (30 seconds)
- [ ] Unit tests added for lesson create/update API
- [ ] Manual QA: Create lesson → Save draft → Verify appears in lesson list
- [ ] Manual QA: Edit lesson → Update content → Save → Verify changes persisted
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Create Lesson Editor Page:**
```typescript
// app/admin/lessons/[id]/page.tsx
import { createServerClient } from '@/lib/supabase/server';
import { LessonEditorForm } from '@/components/admin/LessonEditorForm';
import { redirect } from 'next/navigation';

export default async function LessonEditorPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createServerClient();
  const isNew = params.id === 'new';
  
  // Fetch lesson if editing
  let lesson = null;
  if (!isNew) {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', params.id)
      .single();
    
    if (error || !data) {
      redirect('/admin/lessons');
    }
    
    lesson = data;
  }
  
  // Fetch tracks and modules for selectors
  const { data: tracks } = await supabase
    .from('tracks')
    .select('*, modules(*)');
  
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          {isNew ? 'Create New Lesson' : 'Edit Lesson'}
        </h1>
      </div>
      
      <LessonEditorForm
        lesson={lesson}
        tracks={tracks || []}
      />
    </div>
  );
}
```

**2. Create Lesson Editor Form Component:**
```typescript
// app/components/admin/LessonEditorForm.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { MarkdownEditor } from '@/components/admin/MarkdownEditor';
import { CodeEditor } from '@/components/CodeEditor';
import { LessonPreview } from '@/components/admin/LessonPreview';
import { useDebouncedCallback } from 'use-debounce';

interface LessonEditorFormProps {
  lesson: any | null;
  tracks: any[];
}

export function LessonEditorForm({ lesson, tracks }: LessonEditorFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  const [formData, setFormData] = useState({
    title: lesson?.title || '',
    description: lesson?.description || '',
    track_id: lesson?.track_id || '',
    module_id: lesson?.module_id || '',
    order_in_module: lesson?.order_in_module || 1,
    video_url: lesson?.video_url || '',
    content: lesson?.content || '',
    code_template: lesson?.code_template || '',
    exercises: lesson?.exercises || [],
    status: lesson?.status || 'draft',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Get modules for selected track
  const selectedTrack = tracks.find((t) => t.id === formData.track_id);
  const modules = selectedTrack?.modules || [];
  
  // Validate form
  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.track_id) {
      newErrors.track_id = 'Track is required';
    }
    
    if (!formData.module_id) {
      newErrors.module_id = 'Module is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Auto-save (debounced 30 seconds)
  const autoSave = useDebouncedCallback(async () => {
    if (!lesson) return; // Only auto-save existing lessons
    
    try {
      await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      console.log('Auto-saved');
    } catch (error) {
      console.error('Auto-save error:', error);
    }
  }, 30000);
  
  // Trigger auto-save on form change
  useEffect(() => {
    autoSave();
  }, [formData]);
  
  // Save lesson
  const handleSave = async () => {
    if (!validate()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const url = lesson
        ? `/api/admin/lessons/${lesson.id}`
        : '/api/admin/lessons';
      
      const method = lesson ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save lesson');
      }
      
      toast({
        title: 'Success',
        description: 'Lesson saved as draft',
      });
      
      // Redirect to lesson list
      router.push('/admin/lessons');
      
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        title: 'Save Error',
        description: error.message || 'Failed to save lesson',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  return (
    <div className="grid grid-cols-2 gap-6">
      {/* Editor (Left) */}
      <div className="space-y-6">
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Introduction to React Hooks"
            maxLength={100}
          />
          {errors.title && (
            <p className="text-sm text-destructive mt-1">{errors.title}</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the lesson"
            maxLength={500}
            rows={3}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="track">Track *</Label>
            <Select
              id="track"
              value={formData.track_id}
              onValueChange={(value) =>
                setFormData({ ...formData, track_id: value, module_id: '' })
              }
            >
              <option value="">Select track</option>
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title}
                </option>
              ))}
            </Select>
            {errors.track_id && (
              <p className="text-sm text-destructive mt-1">{errors.track_id}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="module">Module *</Label>
            <Select
              id="module"
              value={formData.module_id}
              onValueChange={(value) => setFormData({ ...formData, module_id: value })}
              disabled={!formData.track_id}
            >
              <option value="">Select module</option>
              {modules.map((module) => (
                <option key={module.id} value={module.id}>
                  {module.title}
                </option>
              ))}
            </Select>
            {errors.module_id && (
              <p className="text-sm text-destructive mt-1">{errors.module_id}</p>
            )}
          </div>
        </div>
        
        <div>
          <Label htmlFor="video_url">Video URL (Cloudflare Stream ID)</Label>
          <Input
            id="video_url"
            value={formData.video_url}
            onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
            placeholder="e.g., abc123xyz"
          />
        </div>
        
        <div>
          <Label htmlFor="content">Lesson Content (Markdown)</Label>
          <MarkdownEditor
            value={formData.content}
            onChange={(value) => setFormData({ ...formData, content: value })}
          />
        </div>
        
        <div>
          <Label htmlFor="code_template">Starter Code</Label>
          <CodeEditor
            value={formData.code_template}
            onChange={(value) => setFormData({ ...formData, code_template: value })}
            language="javascript"
            height="200px"
          />
        </div>
        
        <div className="flex gap-4">
          <Button onClick={handleSave} disabled={isSaving} className="flex-1">
            {isSaving ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'Hide' : 'Show'} Preview
          </Button>
        </div>
      </div>
      
      {/* Preview (Right) */}
      {showPreview && (
        <div className="border-l pl-6">
          <h3 className="text-lg font-semibold mb-4">Student View</h3>
          <LessonPreview lesson={formData} />
        </div>
      )}
    </div>
  );
}
```

**3. Create Markdown Editor Component:**
```typescript
// app/components/admin/MarkdownEditor.tsx
'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { lowlight } from 'lowlight';
import { Button } from '@/components/ui/button';
import { Bold, Italic, Code, List, ListOrdered, Heading } from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });
  
  if (!editor) {
    return null;
  }
  
  return (
    <div className="border rounded-lg">
      {/* Toolbar */}
      <div className="flex gap-1 p-2 border-b">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'bg-accent' : ''}
        >
          <Bold className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'bg-accent' : ''}
        >
          <Italic className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={editor.isActive('code') ? 'bg-accent' : ''}
        >
          <Code className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'bg-accent' : ''}
        >
          <List className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'bg-accent' : ''}
        >
          <ListOrdered className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive('heading', { level: 2 }) ? 'bg-accent' : ''}
        >
          <Heading className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Editor */}
      <EditorContent
        editor={editor}
        className="prose max-w-none p-4 min-h-[300px]"
      />
    </div>
  );
}
```

**4. Create Lesson Preview Component:**
```typescript
// app/components/admin/LessonPreview.tsx
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

export function LessonPreview({ lesson }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{lesson.title || 'Untitled Lesson'}</h1>
        <p className="text-muted-foreground">{lesson.description}</p>
      </div>
      
      {lesson.video_url && (
        <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
          <p className="text-white">Video: {lesson.video_url}</p>
        </div>
      )}
      
      {lesson.content && (
        <div className="prose max-w-none">
          <ReactMarkdown
            components={{
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={vscDarkPlus}
                    language={match[1]}
                    PreTag="div"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {lesson.content}
          </ReactMarkdown>
        </div>
      )}
      
      {lesson.code_template && (
        <div>
          <h3 className="text-lg font-semibold mb-2">Starter Code</h3>
          <SyntaxHighlighter style={vscDarkPlus} language="javascript">
            {lesson.code_template}
          </SyntaxHighlighter>
        </div>
      )}
    </div>
  );
}
```

**5. Create Lesson Create/Update API Routes:**
```typescript
// app/api/admin/lessons/route.ts (POST - Create)
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Check role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    
    if (!profile || !['instructor', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const body = await req.json();
    
    // Insert lesson
    const { data, error } = await supabase
      .from('lessons')
      .insert({
        ...body,
        created_by: user.id,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(data);
    
  } catch (error: any) {
    console.error('Create lesson error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create lesson' },
      { status: 500 }
    );
  }
}

// app/api/admin/lessons/[id]/route.ts (PATCH - Update)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    
    // Update lesson
    const { data, error } = await supabase
      .from('lessons')
      .update({
        ...body,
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
    console.error('Update lesson error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update lesson' },
      { status: 500 }
    );
  }
}
```

---

### Required Dependencies

```bash
# Markdown editor
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-code-block-lowlight lowlight

# Markdown rendering (preview)
npm install react-markdown react-syntax-highlighter
npm install -D @types/react-syntax-highlighter

# Debounce hook
npm install use-debounce
```

---

### Database Schema Updates

**Add `created_by` column to `lessons` table:**
```sql
ALTER TABLE lessons
ADD COLUMN created_by UUID REFERENCES auth.users(id);

ALTER TABLE lessons
ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
```

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/admin/lessons.test.ts
describe('POST /api/admin/lessons', () => {
  it('creates new lesson', async () => {
    const response = await POST({
      body: JSON.stringify({
        title: 'Test Lesson',
        track_id: 'track-1',
        module_id: 'module-1',
        content: 'Lesson content',
      }),
    });
    
    expect(response.status).toBe(200);
  });
});
```

**Manual Testing:**
1. Create new lesson → Fill in title, track, module → Save draft
2. Verify lesson appears in lesson list
3. Edit lesson → Update content → Save → Verify changes persisted
4. Test markdown rendering in preview pane
5. Test auto-save (wait 30 seconds after editing)

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/admin-lesson-editor.png`  
**Design specs:**
- Split-screen layout (editor left, preview right)
- Markdown toolbar: Icon buttons for formatting
- Save button: Primary color, disabled while saving

---

## Risks & Mitigation

**Risk 1:** Tiptap editor complex to integrate  
**Mitigation:** Use basic Tiptap configuration, defer advanced features to P1.

**Risk 2:** Auto-save conflicts with manual save  
**Mitigation:** Cancel auto-save timer when user clicks "Save Draft".

**Risk 3:** Large lesson content (>100KB) causes slow saves  
**Mitigation:** Show loading spinner, optimize database queries.

---

## Dependencies

**Blocked by:**
- Story 3-05 (Admin CMS: Lesson List) — Editor navigates from lesson list

**Blocks:**
- Story 3-07 (Admin CMS: Publishing) — Publishing workflow depends on editor structure

---

## Notes

- **Estimated time:** 8 hours (3h form layout, 2h markdown editor, 2h preview pane, 1h testing)
- **Production considerations:**
  - Add image upload (for markdown images)
  - Add video preview (embed Cloudflare Stream player)
  - Add exercise builder (drag-and-drop UI)
- **Next action:** Once Story 3-06 is complete, proceed to Story 3-07 (Admin CMS: Publishing)

---

**Reference Documentation:**
- Tiptap: https://tiptap.dev/
- react-markdown: https://github.com/remarkjs/react-markdown
- Monaco Editor: https://microsoft.github.io/monaco-editor/
