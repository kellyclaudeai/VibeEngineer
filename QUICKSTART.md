# VibeEngineer - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Create Supabase Project (5 minutes)

1. Visit [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Configure:
   - **Name:** `vibe-engineer-dev`
   - **Database Password:** (generate strong password)
   - **Region:** (select closest to your location)
4. Wait ~2 minutes for provisioning
5. Go to **Settings** → **API** and copy:
   - **Project URL** → save for next step
   - **anon public** key → save for next step
   - **service_role** key → save for next step

### Step 2: Configure Environment Variables (2 minutes)

```bash
cd app
cp .env.local .env.local.backup
nano .env.local  # or use your favorite editor
```

Fill in these required values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Stripe (use test keys from dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_your-key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-key
```

### Step 3: Run Development Server (1 minute)

```bash
npm install
npm run dev
```

**Open:** [http://localhost:3000](http://localhost:3000)

**Verify:**
- ✅ Landing page loads
- ✅ Visit `/api/test` — should show "Supabase client configured successfully"
- ✅ Visit `/dashboard` — should show "Not authenticated"

---

## 📝 Next: Deploy to Vercel

### Push to GitHub
```bash
# Create GitHub repo at: github.com/new
# Name it: vibe-engineer
# Then:

git remote add origin https://github.com/YOUR_USERNAME/vibe-engineer.git
git branch -M main
git push -u origin main
```

### Deploy to Vercel
1. Visit [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. **Root Directory:** `app`
4. Add environment variables (same as `.env.local`)
5. Click **Deploy**

**You're done!** 🎉

Your VibeEngineer app is now live at `https://vibe-engineer-xxx.vercel.app`

---

## 📚 What's Next?

After successful deployment, proceed to:

**Story 2: Database Schema Implementation** (5 points)
- Create Supabase database tables
- Set up Row Level Security (RLS)
- Seed initial data (tracks, modules)

See: `implementation-artifacts/stories/sprint-1-02-database-schema.md`

---

## 🆘 Troubleshooting

**Issue:** "Module not found" errors  
**Fix:** Run `npm install` again

**Issue:** Supabase connection fails  
**Fix:** Check `.env.local` has correct values (URL should start with `https://`)

**Issue:** Build fails  
**Fix:** Run `npm run type-check` to see all TypeScript errors

**Issue:** Environment variables not loading  
**Fix:** Restart dev server (`Ctrl+C` then `npm run dev`)

---

For detailed setup instructions, see: **[app/README.md](app/README.md)**
