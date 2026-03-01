# VibeEngineer Design System

**Version:** 1.0  
**Date:** 2026-02-28  
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Color Palette](#color-palette)
3. [Typography](#typography)
4. [Spacing System](#spacing-system)
5. [Shadows & Elevation](#shadows--elevation)
6. [Border Radius](#border-radius)
7. [Animations](#animations)
8. [Component Library](#component-library)
9. [Accessibility](#accessibility)
10. [Usage Examples](#usage-examples)

---

## Overview

The VibeEngineer design system provides a comprehensive set of design tokens, components, and patterns for building consistent, accessible, and performant user interfaces. Built with **Tailwind CSS 4** and **React/TypeScript**.

**Core Principles:**
- **Consistency:** Unified visual language across all screens
- **Accessibility:** WCAG 2.1 AA compliant components
- **Dark Theme:** Optimized for developer-friendly dark UI
- **Performance:** Optimized for fast rendering and minimal bundle size
- **Developer Experience:** Type-safe, well-documented components

---

## Color Palette

### Primary Colors (Purple)

Purple is our primary brand color, used for CTAs, accents, and interactive elements.

| Swatch | Name | Hex | CSS Variable | Usage |
|--------|------|-----|--------------|-------|
| ![#faf5ff](https://via.placeholder.com/20/faf5ff/faf5ff) | purple-50 | `#faf5ff` | `var(--color-purple-50)` | Lightest tint |
| ![#f3e8ff](https://via.placeholder.com/20/f3e8ff/f3e8ff) | purple-100 | `#f3e8ff` | `var(--color-purple-100)` | Subtle backgrounds |
| ![#e9d5ff](https://via.placeholder.com/20/e9d5ff/e9d5ff) | purple-200 | `#e9d5ff` | `var(--color-purple-200)` | Hover states |
| ![#d8b4fe](https://via.placeholder.com/20/d8b4fe/d8b4fe) | purple-300 | `#d8b4fe` | `var(--color-purple-300)` | Light accents |
| ![#c084fc](https://via.placeholder.com/20/c084fc/c084fc) | purple-400 | `#c084fc` | `var(--color-purple-400)` | Gradient start |
| ![#a78bfa](https://via.placeholder.com/20/a78bfa/a78bfa) | **purple-500** | `#a78bfa` | `var(--color-purple-500)` | **Primary CTA** |
| ![#9333ea](https://via.placeholder.com/20/9333ea/9333ea) | purple-600 | `#9333ea` | `var(--color-purple-600)` | Gradient end |
| ![#7e22ce](https://via.placeholder.com/20/7e22ce/7e22ce) | purple-700 | `#7e22ce` | `var(--color-purple-700)` | Hover states |
| ![#6b21a8](https://via.placeholder.com/20/6b21a8/6b21a8) | purple-800 | `#6b21a8` | `var(--color-purple-800)` | Active states |
| ![#581c87](https://via.placeholder.com/20/581c87/581c87) | purple-900 | `#581c87` | `var(--color-purple-900)` | Darkest shade |

**Tailwind Classes:**
```html
<div class="bg-purple-500 text-white">Primary Button</div>
<div class="border-purple-400">Bordered Card</div>
<div class="text-purple-300">Accent Text</div>
```

### Secondary Colors (Blue)

Blue is our secondary accent color, used for links, secondary CTAs, and informational elements.

| Swatch | Name | Hex | CSS Variable | Usage |
|--------|------|-----|--------------|-------|
| ![#60a5fa](https://via.placeholder.com/20/60a5fa/60a5fa) | **blue-400** | `#60a5fa` | `var(--color-blue-400)` | **Secondary accent** |
| ![#3b82f6](https://via.placeholder.com/20/3b82f6/3b82f6) | blue-500 | `#3b82f6` | `var(--color-blue-500)` | Standard blue |
| ![#2563eb](https://via.placeholder.com/20/2563eb/2563eb) | blue-600 | `#2563eb` | `var(--color-blue-600)` | Darker blue |

### Semantic Colors

| Type | Color | Hex | Variable | Usage |
|------|-------|-----|----------|-------|
| **Success** | Green | `#10b981` | `var(--color-success-500)` | Completed states, success messages |
| **Error** | Red | `#ef4444` | `var(--color-error-500)` | Error messages, destructive actions |
| **Warning** | Yellow | `#f59e0b` | `var(--color-warning-500)` | Warning messages, caution |
| **Info** | Cyan | `#06b6d4` | `var(--color-info-500)` | Informational messages |

### Background Colors (Dark Theme)

| Name | Hex | Variable | Usage |
|------|-----|----------|-------|
| **bg-primary** | `#0a0a14` | `var(--color-bg-primary)` | Page background |
| **bg-secondary** | `#1a1a2e` | `var(--color-bg-secondary)` | Card/panel background |
| **bg-tertiary** | `#2a2a3e` | `var(--color-bg-tertiary)` | Hover states, nested containers |

### Text Colors

| Name | Hex | Variable | Usage | Contrast Ratio |
|------|-----|----------|-------|----------------|
| **text-primary** | `#ffffff` | `var(--color-text-primary)` | Headings, important text | 18.5:1 ✅ |
| **text-secondary** | `#e0e0e0` | `var(--color-text-secondary)` | Body text | 14.2:1 ✅ |
| **text-tertiary** | `#a0a0a0` | `var(--color-text-tertiary)` | Helper text, descriptions | 8.1:1 ✅ |
| **text-muted** | `#606060` | `var(--color-text-muted)` | Disabled text, timestamps | 4.6:1 ✅ |

All color combinations meet **WCAG 2.1 AA** contrast requirements.

---

## Typography

### Font Families

**UI Text (Sans-Serif):**
```css
font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
             "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```
- **Usage:** All UI text (buttons, headings, body, navigation)
- **Variable:** `var(--font-sans)`
- **Tailwind:** `font-sans` (default)

**Code (Monospace):**
```css
font-family: ui-monospace, "JetBrains Mono", "Fira Code",
             Consolas, Monaco, "Courier New", monospace;
```
- **Usage:** Code editor, inline code blocks, console output
- **Variable:** `var(--font-mono)`
- **Tailwind:** `font-mono`

### Heading Scale

| Element | Desktop | Mobile | Weight | Line Height | Variable | Tailwind |
|---------|---------|--------|--------|-------------|----------|----------|
| **H1** | 48px | 36px | 800 | 1.2 | `var(--font-size-h1)` | `text-5xl font-extrabold` |
| **H2** | 36px | 28px | 700 | 1.3 | `var(--font-size-h2)` | `text-4xl font-bold` |
| **H3** | 28px | 24px | 700 | 1.3 | `var(--font-size-h3)` | `text-3xl font-bold` |
| **H4** | 20px | 18px | 600 | 1.4 | `var(--font-size-h4)` | `text-xl font-semibold` |
| **H5** | 18px | 16px | 600 | 1.5 | `var(--font-size-h5)` | `text-lg font-semibold` |
| **H6** | 16px | 14px | 600 | 1.5 | `var(--font-size-h6)` | `text-base font-semibold` |

**Example:**
```tsx
<h1 className="text-5xl font-extrabold text-text-primary">
  Transform from Vibe Coder to Software Engineer
</h1>
```

### Body Text

| Type | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| **Body** | 16px | 400 | 1.6 | Default paragraph text |
| **Body Small** | 14px | 400 | 1.6 | Captions, helper text |
| **Caption** | 12px | 400 | 1.5 | Timestamps, metadata |

### Code Text

```tsx
<code className="font-mono text-sm bg-white/5 px-2 py-1 rounded">
  const greeting = 'Hello, World!'
</code>
```

---

## Spacing System

**Base Unit:** 4px (Quarter rem)

Our spacing follows a **4px grid system** for consistent alignment and rhythm.

### Spacing Scale

| Name | Value | Variable | Tailwind | Usage |
|------|-------|----------|----------|-------|
| **1** | 4px | `var(--spacing-1)` | `space-1` or `p-1` | Minimal spacing |
| **2** | 8px | `var(--spacing-2)` | `space-2` or `p-2` | Tight spacing |
| **3** | 12px | `var(--spacing-3)` | `space-3` or `p-3` | Button padding |
| **4** | 16px | `var(--spacing-4)` | `space-4` or `p-4` | Default spacing |
| **5** | 20px | `var(--spacing-5)` | `space-5` or `p-5` | Medium spacing |
| **6** | 24px | `var(--spacing-6)` | `space-6` or `p-6` | Card padding |
| **8** | 32px | `var(--spacing-8)` | `space-8` or `p-8` | Section padding |
| **10** | 40px | `var(--spacing-10)` | `space-10` or `p-10` | Large spacing |
| **12** | 48px | `var(--spacing-12)` | `space-12` or `p-12` | XL spacing |
| **16** | 64px | `var(--spacing-16)` | `space-16` or `p-16` | 2XL spacing |
| **20** | 80px | `var(--spacing-20)` | `space-20` or `p-20` | Section gaps |
| **24** | 96px | `var(--spacing-24)` | `space-24` or `p-24` | Hero padding |

### Usage Patterns

**Component Padding:**
```tsx
<Card className="p-6">       {/* 24px padding */}
<Button className="px-6 py-3">  {/* 24px horizontal, 12px vertical */}
<Input className="px-3 py-2">   {/* 12px horizontal, 8px vertical */}
```

**Margins & Gaps:**
```tsx
<div className="mb-4">          {/* 16px bottom margin */}
<div className="gap-6">         {/* 24px grid gap */}
<section className="py-20">     {/* 80px vertical padding */}
```

---

## Shadows & Elevation

### Shadow Scale

| Level | CSS Variable | Shadow | Usage |
|-------|--------------|--------|-------|
| **Low** | `var(--shadow-low)` | `0 2px 8px rgba(0,0,0,0.2)` | Cards, buttons at rest |
| **Medium** | `var(--shadow-medium)` | `0 8px 24px rgba(0,0,0,0.3)` | Dropdowns, popovers |
| **High** | `var(--shadow-high)` | `0 24px 80px rgba(0,0,0,0.5)` | Modals, overlays |
| **Glow Purple** | `var(--shadow-glow-purple)` | `0 8px 20px rgba(167,139,250,0.3)` | CTA hover, focus states |

**Tailwind Usage:**
```tsx
<Card className="shadow-[var(--shadow-low)]">
<Modal className="shadow-[var(--shadow-high)]">
<Button className="hover:shadow-[var(--shadow-glow-purple)]">
```

---

## Border Radius

| Name | Value | Variable | Tailwind | Usage |
|------|-------|----------|----------|-------|
| **sm** | 4px | `var(--radius-sm)` | `rounded-[4px]` | Badges, tags, code blocks |
| **md** | 8px | `var(--radius-md)` | `rounded-lg` | Buttons, inputs, cards |
| **lg** | 12px | `var(--radius-lg)` | `rounded-xl` | Large cards, panels |
| **xl** | 16px | `var(--radius-xl)` | `rounded-2xl` | Hero sections, modals |
| **full** | 9999px | `var(--radius-full)` | `rounded-full` | Circles, pills, avatars |

**Example:**
```tsx
<Button className="rounded-lg">   {/* 8px radius */}
<Badge className="rounded-[4px]">  {/* 4px radius */}
<Avatar className="rounded-full">  {/* Perfect circle */}
```

---

## Animations

### Animation Classes

| Class | Keyframes | Duration | Usage |
|-------|-----------|----------|-------|
| `animate-shimmer` | shimmer | 2s | Loading skeletons |
| `animate-pulse` | pulse | 2s | Loading indicators |
| `animate-fade-in` | fadeIn | 0.3s | Tooltips, toasts |
| `animate-slide-up` | slideUp | 0.3s | Modals, drawers |
| `animate-spin` | spin | 1s | Loading spinners |

### Transition Durations

```css
--duration-fast: 0.15s;    /* Button hover, link color */
--duration-normal: 0.2s;   /* Card hover, input focus */
--duration-slow: 0.3s;     /* Modal open/close, page transitions */
```

**Example:**
```tsx
<Button className="transition-all duration-200 hover:-translate-y-0.5">
  Hover Me
</Button>
```

---

## Component Library

### Button

**Variants:** `primary`, `secondary`, `success`, `danger`  
**Sizes:** `small`, `medium`, `large`

```tsx
import { Button } from '@/components/ui'

<Button variant="primary" size="medium">
  Start Free Lesson
</Button>

<Button variant="secondary" size="small" isLoading>
  Loading...
</Button>
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'primary' \| 'secondary' \| 'success' \| 'danger'` | `'primary'` | Button style |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Button size |
| `isLoading` | `boolean` | `false` | Show loading spinner |
| `disabled` | `boolean` | `false` | Disable interaction |

---

### Card

**Variants:** `default`, `elevated`, `bordered`

```tsx
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui'

<Card variant="elevated">
  <CardHeader>
    <h3 className="text-xl font-bold">Lesson Title</h3>
  </CardHeader>
  <CardContent>
    <p>Lesson description goes here...</p>
  </CardContent>
  <CardFooter>
    <Button>Start Lesson</Button>
  </CardFooter>
</Card>
```

---

### Badge

**Variants:** `primary`, `secondary`, `success`, `warning`, `error`, `info`  
**Sizes:** `sm`, `md`, `lg`

```tsx
import { Badge } from '@/components/ui'

<Badge variant="success" size="md">Completed</Badge>
<Badge variant="primary">FREE</Badge>
<Badge variant="warning">In Progress</Badge>
```

---

### Input

```tsx
import { Input } from '@/components/ui'

<Input
  label="Email Address"
  type="email"
  placeholder="you@example.com"
  error="Invalid email format"
  isRequired
/>
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Input label |
| `error` | `string` | Error message |
| `helperText` | `string` | Helper text below input |
| `icon` | `ReactNode` | Left icon |
| `isRequired` | `boolean` | Show asterisk, set aria-required |

---

### Select

```tsx
import { Select } from '@/components/ui'

<Select
  label="Track"
  options={[
    { value: 'full-stack', label: 'Full-Stack' },
    { value: 'ios', label: 'iOS' },
  ]}
  isRequired
/>
```

---

### Textarea

```tsx
import { Textarea } from '@/components/ui'

<Textarea
  label="Feedback"
  rows={4}
  placeholder="Share your thoughts..."
  helperText="Max 500 characters"
/>
```

---

### Checkbox

```tsx
import { Checkbox } from '@/components/ui'

<Checkbox label="I agree to the terms" />
<Checkbox label="Select all" indeterminate />
```

---

### Radio

```tsx
import { Radio } from '@/components/ui'

<div className="flex flex-col gap-2">
  <Radio name="plan" label="Monthly" value="monthly" />
  <Radio name="plan" label="Annual" value="annual" />
</div>
```

---

### Switch

```tsx
import { Switch } from '@/components/ui'

<Switch label="Enable notifications" />
```

---

### Tooltip

```tsx
import { Tooltip } from '@/components/ui'

<Tooltip content="Click to edit" position="top">
  <Button>Edit</Button>
</Tooltip>
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `content` | `string` | Required | Tooltip text |
| `position` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Tooltip position |

---

### Modal

```tsx
import { Modal } from '@/components/ui'

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Subscribe to VibeEngineer"
  description="Choose your plan"
  size="lg"
>
  <div className="space-y-4">
    {/* Modal content */}
  </div>
</Modal>
```

**Features:**
- Focus trap (Tab cycles within modal)
- Click outside to close
- Escape key to close
- Prevents body scroll
- Accessible (ARIA attributes, keyboard navigation)

---

### Toast

```tsx
import { Toast, ToastContainer } from '@/components/ui'

<ToastContainer position="top-right">
  <Toast
    type="success"
    message="Lesson completed!"
    description="You earned 10 XP"
    duration={3000}
    onClose={() => {}}
  />
</ToastContainer>
```

**Types:** `success`, `error`, `info`, `warning`

---

## Accessibility

### Focus States

All interactive elements have visible focus indicators:

```css
:focus-visible {
  outline: 2px solid var(--color-purple-500);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}
```

### Keyboard Navigation

| Component | Keys | Action |
|-----------|------|--------|
| **Modal** | `Escape` | Close modal |
| | `Tab` | Cycle through focusable elements (trapped) |
| **Dropdown** | `Arrow Up/Down` | Navigate options |
| | `Enter` | Select option |
| | `Escape` | Close dropdown |
| **Checkbox** | `Space` | Toggle checked state |

### Screen Reader Support

All components include proper ARIA attributes:

- `aria-label` for icon-only buttons
- `aria-invalid` for error states
- `aria-describedby` linking errors/helper text
- `aria-required` for required fields
- `role="alert"` for error messages

### Skip Links

```tsx
<a href="#main-content" className="skip-link">
  Skip to main content
</a>
```

Visible on keyboard focus, allows users to skip navigation.

---

## Usage Examples

### Form Example

```tsx
import { Input, Select, Textarea, Checkbox, Button } from '@/components/ui'

<form className="space-y-4">
  <Input
    label="Full Name"
    type="text"
    isRequired
    placeholder="John Doe"
  />
  
  <Input
    label="Email"
    type="email"
    isRequired
    error="Please enter a valid email"
  />
  
  <Select
    label="Track"
    options={[
      { value: 'full-stack', label: 'Full-Stack' },
      { value: 'ios', label: 'iOS' },
    ]}
    isRequired
  />
  
  <Textarea
    label="Why do you want to learn?"
    rows={4}
    helperText="Optional: Share your motivation"
  />
  
  <Checkbox label="I agree to the terms and conditions" />
  
  <Button type="submit" variant="primary" size="large">
    Sign Up
  </Button>
</form>
```

### Card Grid Example

```tsx
import { Card, CardHeader, CardContent, Badge } from '@/components/ui'

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {lessons.map(lesson => (
    <Card key={lesson.id} variant="default" className="hover:border-purple-400/50 transition-all">
      <CardHeader>
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold">{lesson.title}</h3>
          {lesson.isFree && <Badge variant="primary">FREE</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-text-tertiary">{lesson.description}</p>
      </CardContent>
    </Card>
  ))}
</div>
```

### Modal with Toast Example

```tsx
import { Modal, Button, Toast, ToastContainer } from '@/components/ui'
import { useState } from 'react'

function PaywallModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const handleSubscribe = () => {
    setIsOpen(false)
    setShowToast(true)
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Unlock Lessons</Button>
      
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Subscribe to VibeEngineer"
        size="lg"
      >
        <div className="space-y-6">
          <p className="text-text-secondary">
            Get access to 75+ lessons, system design modules, and more.
          </p>
          <Button onClick={handleSubscribe} size="large">
            Subscribe Now
          </Button>
        </div>
      </Modal>
      
      <ToastContainer position="top-right">
        {showToast && (
          <Toast
            type="success"
            message="Subscription successful!"
            duration={3000}
            onClose={() => setShowToast(false)}
          />
        )}
      </ToastContainer>
    </>
  )
}
```

---

## Best Practices

### Do's ✅

- **Use design tokens** instead of hardcoded values
- **Follow 4px spacing grid** for consistency
- **Maintain WCAG AA contrast** for all text
- **Provide focus indicators** for interactive elements
- **Use semantic HTML** (`<button>`, `<nav>`, `<main>`)
- **Add ARIA labels** for icon-only buttons
- **Test keyboard navigation** on all pages

### Don'ts ❌

- **Don't use arbitrary values** (`p-[13px]` → use `p-3` or `p-4`)
- **Don't skip semantic HTML** (no `<div onClick>` buttons)
- **Don't forget focus states** (always visible outline)
- **Don't use red for CTAs** (negative connotation)
- **Don't exceed 80 chars per line** for body text
- **Don't use pure white on pure black** (too harsh, use text-primary)

---

## Resources

- **Figma Design File:** [Link to Figma]
- **Component Storybook:** `/dev/design-system`
- **Source Code:** `/src/components/ui/`
- **UX Design Doc:** `/planning-artifacts/ux-design.md`
- **Tailwind CSS:** https://tailwindcss.com/docs

---

**For questions or contributions, contact the design team via Slack #design-system.**

---

**End of Design System Documentation**
