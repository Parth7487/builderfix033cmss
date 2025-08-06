# Supabase Database Setup Guide

This guide will help you set up Supabase database integration for real-time portfolio management.

## 🚀 Quick Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new account or sign in
3. Create a new project
4. Wait for the database to be ready

### 2. Run Database Migration

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase-migration.sql` 
3. Paste and run the SQL to create the portfolio_projects table

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local`
2. In Supabase dashboard, go to **Settings** > **API**
3. Copy your project URL and anon key
4. Update `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Test the Connection

1. Restart your dev server: `npm run dev`
2. Go to `/admin/portfolio` 
3. You should see "Connected to Database" status
4. Try creating, editing, or deleting a project

## ✨ Features Enabled

### Real-time Updates
- Changes in CMS instantly appear on the Work page
- Multiple users can edit simultaneously
- No page refresh needed

### Offline Support
- Works without internet connection
- Automatically syncs when connection restored
- Local caching prevents data loss

### Database Benefits
- All project data stored in Supabase
- Automatic backups
- Scalable and secure
- SQL queries available

## 🔧 Manual Database Setup (Alternative)

If you prefer to set up the database manually:

```sql
-- Create the table
CREATE TABLE portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  brand TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  tech TEXT[] DEFAULT '{}',
  image TEXT NOT NULL,
  video_url TEXT,
  live_url TEXT NOT NULL,
  featured BOOLEAN DEFAULT false,
  has_video BOOLEAN DEFAULT false,
  metrics JSONB DEFAULT '{"conversion": "0%", "load_time": "0s"}',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_portfolio_projects_status ON portfolio_projects(status);
CREATE INDEX idx_portfolio_projects_category ON portfolio_projects(category);

-- Enable RLS
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view published projects" ON portfolio_projects
  FOR SELECT USING (status = 'published');

CREATE POLICY "Authenticated users can manage projects" ON portfolio_projects
  FOR ALL TO authenticated USING (true);
```

## 📊 Data Migration

The system automatically migrates your existing localStorage data to Supabase on first connection. Your 30 portfolio projects will be preserved.

## 🔒 Security

- Row Level Security (RLS) enabled
- Published projects are publicly viewable
- Admin functions require authentication
- All data is encrypted in transit

## 🛠️ Troubleshooting

### "Database unavailable" message
- Check your internet connection
- Verify environment variables are correct
- Ensure Supabase project is active

### Data not syncing
- Check browser console for errors
- Verify RLS policies are set correctly
- Try the manual sync button in CMS

### Connection status shows offline
- Environment variables might be missing
- Supabase project may be paused
- Check network connectivity

Need help? The system gracefully falls back to localStorage if Supabase is unavailable.
