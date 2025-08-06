# Supabase CMS Setup Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose organization, name your project (e.g., "parth-portfolio-cms")
4. Set a secure database password
5. Wait for project creation (~2 minutes)

### Step 2: Get Your Credentials
1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - `Project URL` (starts with https://...supabase.co)
   - `anon public` key (starts with eyJ...)

### Step 3: Configure Environment Variables
You have two options:

#### Option A: Use DevServerControl (Recommended)
```bash
# Set environment variables directly
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

#### Option B: Create .env.local file
```bash
# Copy .env.example to .env.local
cp .env.example .env.local

# Edit .env.local with your credentials
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Step 4: Create Database Schema
1. In Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the contents of `supabase/migrations/001_portfolio_cms.sql`
4. Click "Run" to execute the migration

## 🎯 What This Sets Up

### Database Tables
- **`portfolio_projects`** - Main CMS table for portfolio data
- **Indexes** - Optimized for fast queries
- **RLS Policies** - Secure public/admin access
- **Real-time subscriptions** - Live updates

### Sample Data
- 3 featured portfolio projects pre-loaded
- Categories: Fashion, Beauty
- Full metadata including metrics, tags, tech stacks

### Features Enabled
- ✅ **Real-time updates** - Changes sync instantly
- ✅ **Offline fallback** - Works without internet
- ✅ **Admin CMS** - Full CRUD operations at `/admin/portfolio`
- ✅ **Public API** - Published projects visible on `/work`
- ✅ **Security** - Row Level Security enabled

## 🔧 Advanced Configuration

### Row Level Security (RLS)
```sql
-- Public can only read published projects
CREATE POLICY "public_read" ON portfolio_projects
  FOR SELECT USING (status = 'published');

-- Authenticated users can do everything
CREATE POLICY "authenticated_all" ON portfolio_projects
  FOR ALL USING (auth.role() = 'authenticated');
```

### Real-time Subscriptions
```typescript
// Already configured in your app
portfolioService.subscribeToChanges((payload) => {
  console.log('Portfolio updated:', payload);
  // App automatically refreshes
});
```

## 🚨 Troubleshooting

### App Shows "Default Mode"
- Check environment variables are set correctly
- Verify Supabase project is active
- Check browser console for connection errors

### Database Connection Errors
```typescript
// Check in browser console
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Supabase Key:', import.meta.env.VITE_SUPABASE_ANON_KEY);
```

### Migration Errors
- Make sure UUID extension is enabled
- Check for table name conflicts
- Verify permissions in Supabase dashboard

## 📱 Using the CMS

### Admin Access
1. Go to `/admin/portfolio` in your app
2. Add, edit, delete portfolio projects
3. Set projects as featured
4. Publish/unpublish projects

### Content Types
- **Title & Brand** - Project identification
- **Description** - Rich text content
- **Category** - Auto-generates filters
- **Tags** - SEO and filtering
- **Tech Stack** - Technologies used
- **Media** - Images and videos
- **Metrics** - Performance data
- **URLs** - Live site links

## 🌐 API Endpoints

### Public Access
```typescript
// Get all published projects
const projects = await portfolioService.getPublished();

// Real-time subscription
const unsubscribe = portfolioService.subscribeToChanges(callback);
```

### Admin Access
```typescript
// Full CRUD operations
await portfolioService.create(project);
await portfolioService.update(id, changes);
await portfolioService.delete(id);
```

## ✅ Verification Checklist

After setup, verify:
- [ ] App shows "CMS Active" status (green dot)
- [ ] Portfolio page loads projects from database
- [ ] Admin page allows editing
- [ ] Changes sync in real-time
- [ ] Offline mode works with cached data

Your CMS is now ready for production! 🎉
