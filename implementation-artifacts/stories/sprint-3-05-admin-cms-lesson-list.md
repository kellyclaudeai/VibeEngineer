# Story 3-05: Admin CMS - Lesson List

**Sprint:** 3  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-04 complete (Stripe integration stable)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer instructor**,  
I want to **view and manage all lessons in an admin panel**,  
So that **I can create, edit, delete, and organize lesson content**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Admin page accessible** — Instructors can access `/admin/lessons` (role-based access control)
- [ ] **Lesson list displayed** — Table shows all lessons with columns: Title, Track, Module, Status, Created Date, Actions
- [ ] **Create lesson button** — "New Lesson" button navigates to lesson editor
- [ ] **Edit button** — Each row has "Edit" button → Navigates to lesson editor
- [ ] **Delete button** — Each row has "Delete" button → Shows confirmation modal → Deletes lesson
- [ ] **Filter by track** — Dropdown filter: All, Full-Stack, iOS
- [ ] **Filter by status** — Dropdown filter: All, Draft, Published
- [ ] **Search by title** — Input field searches lessons by title (debounced)
- [ ] **Pagination** — Show 20 lessons per page, with next/prev buttons
- [ ] **Sort by column** — Click column headers to sort (Title, Created Date, Status)

### Non-Functional Requirements

- [ ] **Security:** Only users with `role: 'instructor'` or `role: 'admin'` can access `/admin/lessons`
- [ ] **Security:** Supabase RLS policies enforce access control (server-side)
- [ ] **Performance:** Lesson list loads <500ms (with 100 lessons)
- [ ] **Accessibility:** Table has ARIA labels, keyboard navigation (Tab, Enter)
- [ ] **Responsive:** Table scrolls horizontally on mobile (<768px)
- [ ] **UX:** Empty state message if no lessons found

### Definition of Done

- [ ] Code written and tested locally (create/edit/delete lessons)
- [ ] RLS policies created for `lessons` table (instructor-only access)
- [ ] Admin layout component created (sidebar navigation)
- [ ] Unit tests added for lesson list API and filters
- [ ] Manual QA: Test as instructor → Can access admin panel
- [ ] Manual QA: Test as student → Cannot access admin panel (403)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Add `role` Column to `profiles` Table:**
```sql
-- Add role column
ALTER TABLE profiles
ADD COLUMN role TEXT DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin'));

-- Set existing users to 'student' (default)
UPDATE profiles SET role = 'student' WHERE role IS NULL;

-- Manually promote first user to admin (for testing)
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

**2. Create RLS Policies for Admin Access:**
```sql
-- Create admin-only RLS policy for lessons table
CREATE POLICY "Instructors can view all lessons"
  ON lessons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('instructor', 'admin')
    )
  );

CREATE POLICY "Instructors can insert lessons"
  ON lessons FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('instructor', 'admin')
    )
  );

CREATE POLICY "Instructors can update lessons"
  ON lessons FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('instructor', 'admin')
    )
  );

CREATE POLICY "Instructors can delete lessons"
  ON lessons FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('instructor', 'admin')
    )
  );
```

**3. Create Admin Layout Component:**
```typescript
// app/admin/layout.tsx
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  // Check user role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  
  if (!profile || !['instructor', 'admin'].includes(profile.role)) {
    redirect('/'); // Unauthorized
  }
  
  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-background p-8">
        {children}
      </main>
    </div>
  );
}
```

**4. Create Admin Sidebar:**
```typescript
// app/components/admin/AdminSidebar.tsx
import { BookOpen, Settings, Users, BarChart } from 'lucide-react';
import Link from 'next/link';

export function AdminSidebar() {
  const navItems = [
    { href: '/admin/lessons', icon: BookOpen, label: 'Lessons' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/analytics', icon: BarChart, label: 'Analytics' },
    { href: '/admin/settings', icon: Settings, label: 'Settings' },
  ];
  
  return (
    <aside className="w-64 bg-card border-r">
      <div className="p-6">
        <h2 className="text-lg font-semibold">Admin Panel</h2>
      </div>
      <nav className="space-y-1 px-3">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
```

**5. Create Lesson List Page:**
```typescript
// app/admin/lessons/page.tsx
import { createServerClient } from '@/lib/supabase/server';
import { LessonListTable } from '@/components/admin/LessonListTable';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function AdminLessonsPage({
  searchParams,
}: {
  searchParams: { track?: string; status?: string; search?: string; page?: string };
}) {
  const supabase = createServerClient();
  
  // Build query with filters
  let query = supabase
    .from('lessons')
    .select(`
      *,
      modules (
        title,
        tracks (title)
      )
    `, { count: 'exact' });
  
  // Apply filters
  if (searchParams.track && searchParams.track !== 'all') {
    query = query.eq('modules.track_id', searchParams.track);
  }
  
  if (searchParams.status && searchParams.status !== 'all') {
    query = query.eq('status', searchParams.status);
  }
  
  if (searchParams.search) {
    query = query.ilike('title', `%${searchParams.search}%`);
  }
  
  // Pagination
  const page = parseInt(searchParams.page || '1');
  const limit = 20;
  const offset = (page - 1) * limit;
  
  query = query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  const { data: lessons, count, error } = await query;
  
  if (error) {
    console.error('Error fetching lessons:', error);
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Lessons</h1>
        <Button asChild>
          <Link href="/admin/lessons/new">
            New Lesson
          </Link>
        </Button>
      </div>
      
      <LessonListTable 
        lessons={lessons || []} 
        totalCount={count || 0}
        currentPage={page}
      />
    </div>
  );
}
```

**6. Create Lesson List Table Component:**
```typescript
// app/components/admin/LessonListTable.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Edit, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function LessonListTable({ lessons, totalCount, currentPage }) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleDelete = async (lessonId: string) => {
    try {
      await fetch(`/api/admin/lessons/${lessonId}`, { method: 'DELETE' });
      router.refresh();
    } catch (error) {
      console.error('Delete error:', error);
    }
  };
  
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    // Debounced search (use useDebouncedCallback)
    const params = new URLSearchParams(window.location.search);
    params.set('search', value);
    router.push(`/admin/lessons?${params.toString()}`);
  };
  
  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search lessons..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="max-w-sm"
        />
        
        <Select
          onValueChange={(value) => {
            const params = new URLSearchParams(window.location.search);
            params.set('track', value);
            router.push(`/admin/lessons?${params.toString()}`);
          }}
        >
          <option value="all">All Tracks</option>
          <option value="full-stack">Full-Stack</option>
          <option value="ios">iOS</option>
        </Select>
        
        <Select
          onValueChange={(value) => {
            const params = new URLSearchParams(window.location.search);
            params.set('status', value);
            router.push(`/admin/lessons?${params.toString()}`);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </Select>
      </div>
      
      {/* Table */}
      {lessons.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No lessons found. Create your first lesson!
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Track</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lessons.map((lesson) => (
              <TableRow key={lesson.id}>
                <TableCell className="font-medium">{lesson.title}</TableCell>
                <TableCell>{lesson.modules?.tracks?.title}</TableCell>
                <TableCell>{lesson.modules?.title}</TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      lesson.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {lesson.status}
                  </span>
                </TableCell>
                <TableCell>
                  {new Date(lesson.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push(`/admin/lessons/${lesson.id}`)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(lesson.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      
      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {(currentPage - 1) * 20 + 1} to {Math.min(currentPage * 20, totalCount)} of {totalCount} lessons
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => {
              const params = new URLSearchParams(window.location.search);
              params.set('page', String(currentPage - 1));
              router.push(`/admin/lessons?${params.toString()}`);
            }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={currentPage * 20 >= totalCount}
            onClick={() => {
              const params = new URLSearchParams(window.location.search);
              params.set('page', String(currentPage + 1));
              router.push(`/admin/lessons?${params.toString()}`);
            }}
          >
            Next
          </Button>
        </div>
      </div>
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lesson</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this lesson? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) handleDelete(deleteId);
                setDeleteId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
```

**7. Create Delete Lesson API Route:**
```typescript
// app/api/admin/lessons/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function DELETE(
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
    
    // Delete lesson
    const { error } = await supabase
      .from('lessons')
      .delete()
      .eq('id', params.id);
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json({ success: true });
    
  } catch (error: any) {
    console.error('Delete lesson error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete lesson' },
      { status: 500 }
    );
  }
}
```

---

### Database Schema Updates

**Add `status` column to `lessons` table (if not exists):**
```sql
ALTER TABLE lessons
ADD COLUMN status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published'));

-- Add index for faster filtering
CREATE INDEX idx_lessons_status ON lessons(status);
```

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/admin/lessons/page.test.ts
import { render, screen } from '@testing-library/react';
import AdminLessonsPage from '@/app/admin/lessons/page';

describe('AdminLessonsPage', () => {
  it('renders lesson list table', async () => {
    render(<AdminLessonsPage searchParams={{}} />);
    expect(screen.getByText('Lessons')).toBeInTheDocument();
    expect(screen.getByText('New Lesson')).toBeInTheDocument();
  });
  
  it('filters lessons by track', async () => {
    render(<AdminLessonsPage searchParams={{ track: 'full-stack' }} />);
    // Verify only Full-Stack lessons are shown
  });
});
```

**Manual Testing:**
1. **Test as instructor:**
   - Navigate to `/admin/lessons` → Should load
   - Click "New Lesson" → Should navigate to editor
   - Click "Edit" on a lesson → Should navigate to editor
   - Click "Delete" → Confirm modal → Lesson deleted

2. **Test as student:**
   - Navigate to `/admin/lessons` → Should redirect to homepage (403)

3. **Test filters:**
   - Filter by track → Only lessons from that track shown
   - Filter by status → Only draft or published lessons shown
   - Search by title → Only matching lessons shown

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/admin-lesson-list.png`  
**Design specs:**
- Sidebar: 256px width, gray background
- Table: Striped rows, hover state
- Status badges: Green (published), gray (draft)
- Delete button: Red text, shows confirmation modal

---

## Risks & Mitigation

**Risk 1:** Accidental lesson deletion  
**Mitigation:** Show confirmation modal before deleting. Consider soft delete (mark as deleted, don't actually remove from DB).

**Risk 2:** Unauthorized access to admin panel  
**Mitigation:** Enforce RLS policies on server-side. Client-side checks are UX only.

**Risk 3:** Slow query with 1000+ lessons  
**Mitigation:** Add pagination (20 lessons per page), database indexes on `status` and `track_id`.

---

## Dependencies

**Blocked by:**
- Sprint 3 stories 3-01 through 3-04 (Stripe integration stable)

**Blocks:**
- Story 3-06 (Admin CMS: Lesson Editor) — Editor depends on lesson list page

---

## Notes

- **Estimated time:** 5 hours (2h RLS policies + admin layout, 2h lesson list table, 1h testing)
- **Production considerations:**
  - Add soft delete (keep deleted lessons in database for recovery)
  - Add audit log (track who created/edited/deleted lessons)
  - Add bulk actions (delete multiple lessons at once)
- **Next action:** Once Story 3-05 is complete, proceed to Story 3-06 (Admin CMS: Lesson Editor)

---

**Reference Documentation:**
- Supabase RLS: https://supabase.com/docs/guides/auth/row-level-security
- Next.js Layouts: https://nextjs.org/docs/app/building-your-application/routing/pages-and-layouts
- Radix UI Table: https://www.radix-ui.com/docs/primitives/components/table
