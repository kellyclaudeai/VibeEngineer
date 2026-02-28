# VibeEngineer MVP

Master Full-Stack and iOS Development through hands-on learning, real projects, and professional challenges.

## 🚀 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL, Authentication, Storage)
- **Payments:** Stripe
- **Hosting:** Vercel
- **Code Execution:** Web Containers (JS/TS), Cloud VMs (Swift)

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 20+ installed
- npm or yarn
- A Supabase account ([sign up free](https://supabase.com))
- A Stripe account ([sign up](https://stripe.com))
- A Vercel account ([sign up free](https://vercel.com))

## 🛠️ Setup Instructions

### 1. Clone and Install

```bash
# Navigate to the app directory
cd app

# Install dependencies
npm install
```

### 2. Configure Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project (name it `vibe-engineer-dev` or similar)
3. Wait for the project to finish provisioning
4. Go to **Settings** → **API**
5. Copy the following values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key (secret!) → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Configure Stripe

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Enable **Test Mode** (toggle in the sidebar)
3. Go to **Developers** → **API keys**
4. Copy:
   - **Publishable key** → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** → `STRIPE_SECRET_KEY`
5. Create webhook endpoint (for local development, use Stripe CLI):
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Copy the **webhook signing secret** → `STRIPE_WEBHOOK_SECRET`

### 4. Set Up Environment Variables

Copy `.env.local` and fill in your values:

```bash
cp .env.local .env.local.tmp
# Edit .env.local.tmp with your actual values
mv .env.local.tmp .env.local
```

Required variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
STRIPE_SECRET_KEY=sk_test_your-key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-key
STRIPE_WEBHOOK_SECRET=whsec_your-secret

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Initialize Database Schema

The database schema will be created in Story 2 (Database Schema Implementation).

For now, you can test the Supabase connection:

```bash
npm run dev
# Visit http://localhost:3000/api/test
```

Expected response:
```json
{
  "success": true,
  "message": "Supabase client configured successfully",
  "note": "Database schema not yet created (expected for fresh setup)"
}
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.

### 7. Verify Setup

- ✅ Landing page loads at `/`
- ✅ Dashboard page loads at `/dashboard`
- ✅ API test route works at `/api/test`
- ✅ Environment variables are configured
- ✅ No TypeScript errors (`npm run type-check`)
- ✅ No linting errors (`npm run lint`)

## 🚢 Deployment to Vercel

### Initial Setup

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Link your project:
   ```bash
   vercel link
   ```

3. Configure environment variables in Vercel:
   ```bash
   # Set production environment variables
   vercel env add NEXT_PUBLIC_SUPABASE_URL
   vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   vercel env add STRIPE_SECRET_KEY
   vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
   vercel env add STRIPE_WEBHOOK_SECRET
   ```

   Or set them in the [Vercel Dashboard](https://vercel.com/dashboard) under **Settings** → **Environment Variables**.

4. Deploy:
   ```bash
   # Deploy to preview
   vercel

   # Deploy to production
   vercel --prod
   ```

### Auto-Deploy from GitHub

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Initial commit: Next.js 15 + Supabase + Stripe setup"
   git push origin main
   ```

2. Import project in [Vercel Dashboard](https://vercel.com/new)
3. Select your GitHub repository
4. Configure environment variables (same as above)
5. Click **Deploy**

Vercel will automatically deploy on every push to `main`.

## 📁 Project Structure

```
app/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (marketing)/        # Marketing pages (landing, pricing)
│   │   ├── (app)/              # Authenticated app (dashboard, lessons)
│   │   ├── admin/              # Admin CMS (role-restricted)
│   │   ├── api/                # API routes
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Landing page
│   ├── components/             # React components
│   │   ├── ui/                 # Shared UI components
│   │   ├── lesson/             # Lesson-specific components
│   │   ├── dashboard/          # Dashboard components
│   │   └── admin/              # Admin CMS components
│   ├── lib/                    # Utilities and clients
│   │   ├── supabase/           # Supabase client (browser, server)
│   │   ├── stripe/             # Stripe client
│   │   └── api/                # API client functions
│   ├── stores/                 # Zustand stores (global state)
│   ├── hooks/                  # Custom React hooks
│   └── types/                  # TypeScript type definitions
├── public/                     # Static assets
├── .env.local                  # Environment variables (DO NOT COMMIT)
├── .env.example                # Environment variable template
├── package.json
├── tsconfig.json
└── README.md
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Landing page loads without errors
- [ ] Dashboard page loads (shows "Not authenticated" if not logged in)
- [ ] API test route returns success response
- [ ] Environment variables are loaded correctly
- [ ] TypeScript compiles without errors
- [ ] ESLint passes without warnings

### Run Tests

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build (production)
npm run build
```

## 📚 Next Steps

After completing Story 1 (Project Setup), proceed to:

1. **Story 2: Database Schema Implementation** (5 points)
   - Create Supabase database tables
   - Set up Row Level Security (RLS)
   - Seed initial data (tracks, modules)

2. **Story 3: Authentication & User Management** (3 points)
   - Implement signup/login flows
   - Configure Supabase Auth
   - Create user profile pages

3. **Story 4: Lesson Experience** (8 points)
   - Build lesson page with video player
   - Implement code editor (Monaco)
   - Add live preview (Web Containers)

## 🐛 Troubleshooting

### Issue: "Module not found" errors

**Solution:** Run `npm install` again

### Issue: Supabase connection fails

**Solution:** 
1. Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
2. Check Supabase project status (should be "Active")
3. Try visiting `/api/test` to see detailed error

### Issue: Environment variables not loading

**Solution:**
1. Restart dev server (`npm run dev`)
2. Ensure `.env.local` exists and has correct values
3. Check for typos in variable names (must start with `NEXT_PUBLIC_` for client-side access)

### Issue: TypeScript errors

**Solution:**
1. Run `npm install` to ensure all types are installed
2. Check `tsconfig.json` paths are correct
3. Run `npm run type-check` to see all errors

## 📖 Documentation

- [Next.js 15 Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Stripe Docs](https://stripe.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 📝 License

Proprietary - All rights reserved

---

**Built with ❤️ for aspiring engineers**
