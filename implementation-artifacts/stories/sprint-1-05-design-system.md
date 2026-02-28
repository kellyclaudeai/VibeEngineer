# Story: Design System Implementation (Tailwind Config)

**Sprint:** 1  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-01 (Project Setup)

---

## User Story

As a **developer**,  
I want **a complete Tailwind CSS configuration matching the UX design system**,  
So that **I can build UI components with consistent colors, typography, and spacing**.

---

## Acceptance Criteria

**Functional:**
- [ ] Tailwind config extends default theme with custom colors (purple, blue gradients)
- [ ] Typography scale configured (headings H1-H6, body text, captions)
- [ ] Spacing scale configured (4px grid: space-1 = 4px, space-2 = 8px, etc.)
- [ ] Border radius values configured (sm, md, lg, xl, full)
- [ ] Box shadow utilities configured (elevation levels)
- [ ] Custom fonts loaded (Inter for UI, JetBrains Mono for code)
- [ ] Dark theme variables configured (default theme)

**Non-functional:**
- [ ] Performance: Tailwind CSS build time <5 seconds
- [ ] Code organization: Design tokens in separate config file
- [ ] Developer experience: Autocomplete works in VS Code

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] No unit tests required (config file)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Build sample component with design system classes
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Update Tailwind config:**
   - File: `tailwind.config.ts`
   ```typescript
   import type { Config } from 'tailwindcss'
   
   const config: Config = {
     content: [
       './app/**/*.{js,ts,jsx,tsx,mdx}',
       './components/**/*.{js,ts,jsx,tsx,mdx}',
     ],
     theme: {
       extend: {
         colors: {
           // Primary colors
           purple: {
             50: '#faf5ff',
             100: '#f3e8ff',
             200: '#e9d5ff',
             300: '#d8b4fe',
             400: '#c084fc',
             500: '#a78bfa', // Primary
             600: '#9333ea',
             700: '#7e22ce',
             800: '#6b21a8',
             900: '#581c87',
           },
           blue: {
             400: '#60a5fa', // Secondary
             500: '#3b82f6',
             600: '#2563eb',
           },
           // Semantic colors
           success: '#10b981',
           error: '#ef4444',
           warning: '#f59e0b',
           info: '#06b6d4',
           // Dark theme backgrounds
           'bg-primary': '#0a0a14',
           'bg-secondary': '#1a1a2e',
           'bg-tertiary': '#2a2a3e',
           // Text colors
           'text-primary': '#ffffff',
           'text-secondary': '#e0e0e0',
           'text-tertiary': '#a0a0a0',
           'text-muted': '#606060',
         },
         fontFamily: {
           sans: ['Inter', 'system-ui', 'sans-serif'],
           mono: ['JetBrains Mono', 'Courier New', 'monospace'],
         },
         fontSize: {
           // Headings (desktop)
           'h1': ['48px', { lineHeight: '1.2', fontWeight: '800' }],
           'h2': ['36px', { lineHeight: '1.3', fontWeight: '700' }],
           'h3': ['28px', { lineHeight: '1.3', fontWeight: '700' }],
           'h4': ['20px', { lineHeight: '1.4', fontWeight: '600' }],
           'h5': ['18px', { lineHeight: '1.5', fontWeight: '600' }],
           'h6': ['16px', { lineHeight: '1.5', fontWeight: '600' }],
         },
         spacing: {
           '1': '4px',
           '2': '8px',
           '3': '12px',
           '4': '16px',
           '5': '20px',
           '6': '24px',
           '8': '32px',
           '10': '40px',
           '12': '48px',
           '16': '64px',
           '20': '80px',
           '24': '96px',
         },
         borderRadius: {
           'sm': '4px',
           'md': '8px',
           'lg': '12px',
           'xl': '16px',
           'full': '9999px',
         },
         boxShadow: {
           'low': '0 2px 8px rgba(0, 0, 0, 0.2)',
           'medium': '0 8px 24px rgba(0, 0, 0, 0.3)',
           'high': '0 24px 80px rgba(0, 0, 0, 0.5)',
           'glow-purple': '0 8px 20px rgba(167, 139, 250, 0.3)',
         },
       },
     },
     plugins: [],
   }
   
   export default config
   ```

2. **Load custom fonts:**
   - Add Google Fonts to `app/layout.tsx`:
   ```typescript
   import { Inter } from 'next/font/google'
   
   const inter = Inter({ subsets: ['latin'] })
   
   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en" className={inter.className}>
         <body>{children}</body>
       </html>
     )
   }
   ```
   
   - For JetBrains Mono (code editor):
   ```typescript
   import { JetBrains_Mono } from 'next/font/google'
   
   const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })
   ```

3. **Global styles:**
   - File: `app/globals.css`
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   
   @layer base {
     body {
       @apply bg-bg-primary text-text-secondary;
     }
     
     h1 { @apply text-h1 text-text-primary; }
     h2 { @apply text-h2 text-text-primary; }
     h3 { @apply text-h3 text-text-primary; }
     h4 { @apply text-h4 text-text-primary; }
     h5 { @apply text-h5 text-text-primary; }
     h6 { @apply text-h6 text-text-primary; }
     
     p { @apply text-base text-text-secondary; }
   }
   
   @layer components {
     .container {
       @apply max-w-7xl mx-auto px-6;
     }
   }
   ```

4. **Test design system:**
   - Create sample page: `app/design-system/page.tsx`
   - Display all colors, typography scales, spacing examples
   - Verify classes work as expected

**Files to create/modify:**
- `tailwind.config.ts`
- `app/layout.tsx` (font imports)
- `app/globals.css`
- `app/design-system/page.tsx` (test page, can delete post-verification)

**Third-party integrations:**
- Google Fonts (Inter, JetBrains Mono)

**Testing strategy:**
- **Manual tests:**
  1. Build app → Verify no Tailwind errors
  2. Create test component with custom classes → Verify colors render
  3. Test typography → Verify H1-H6 match UX specs
  4. Test spacing → Verify 4px grid system

---

## UX Reference

**Mockup:** N/A (design system config)  
**Prototype:** N/A  
**Design specs:** UX Design Section 6 (Design System)
- Section 6.1: Color Palette
- Section 6.2: Typography
- Section 6.3: Spacing System
- Section 6.4: Borders & Shadows

---

## Risks & Mitigation

**Risk 1:** Font loading delay (FOIT - Flash of Invisible Text)  
**Mitigation:** Use `font-display: swap` (Next.js default), preload critical fonts

**Risk 2:** Tailwind purge removes needed classes  
**Mitigation:** Use `safelist` in Tailwind config for dynamic classes

**Risk 3:** Color values don't match UX specs exactly  
**Mitigation:** Use color picker to verify hex values match mockups

---

## Notes

- **Estimated time:** 5 hours
  - 2 hours: Tailwind config (colors, typography, spacing)
  - 1 hour: Font loading (Google Fonts)
  - 1 hour: Global styles (CSS @layer rules)
  - 1 hour: Testing (build sample components)

- **Color palette reference (UX Design Section 6.1):**
  - Purple-500 (#a78bfa) → Primary CTA color
  - Blue-400 (#60a5fa) → Secondary accents
  - Success (#10b981), Error (#ef4444), Warning (#f59e0b)

- **Typography scale (UX Design Section 6.2):**
  - H1: 48px/36px (desktop/mobile), weight 800
  - Body: 16px, weight 400, line-height 1.6
  - Code: JetBrains Mono, 14px

- **Spacing system (UX Design Section 6.3):**
  - Base unit: 4px
  - Scale: 1 (4px), 2 (8px), 3 (12px), 4 (16px), 6 (24px), 8 (32px)

- **VS Code autocomplete setup:**
  - Install "Tailwind CSS IntelliSense" extension
  - Add to `.vscode/settings.json`:
    ```json
    {
      "tailwindCSS.experimental.classRegex": [
        ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"]
      ]
    }
    ```

- **Next action:** Once design system is configured, proceed to S1-06 (Basic Routing)
