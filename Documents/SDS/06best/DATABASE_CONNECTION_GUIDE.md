# Database Connection Troubleshooting Guide

## 🚨 "Offline Mode" Issue Resolution

If your CMS shows "Offline Mode" instead of "Connected to Database", follow these steps:

### ✅ **Step 1: Check Environment Variables**

Your app needs these environment variables to connect to Supabase:

```bash
VITE_SUPABASE_URL=https://szwkgogjinkupqoqzgxy.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 🔧 **Step 2: Local Development**

For local development, these are set via DevServerControl:
- ✅ **Already configured** in your local environment
- ✅ **Working correctly** (you can edit in CMS locally)

### 🌐 **Step 3: Netlify Production**

For Netlify deployment, environment variables must be set in Netlify dashboard:

#### **Option A: Automatic (Recommended)**
✅ **Already Done!** I've set your Netlify environment variables:
- `VITE_SUPABASE_URL` ✅
- `VITE_SUPABASE_ANON_KEY` ✅

#### **Option B: Manual Setup**
1. Go to [Netlify Dashboard](https://app.netlify.com/projects/parth-portfolio-app)
2. Navigate to **Site settings** → **Environment variables**
3. Add both variables with your Supabase credentials

### 🚀 **Step 4: Redeploy**

After setting environment variables:
1. **Redeploy your site** (trigger new build)
2. **New build picks up** the environment variables
3. **CMS connects** to Supabase automatically

✅ **Already Done!** Your site has been redeployed with environment variables.

### 🧪 **Step 5: Test Connection**

On your live site:
1. Go to `/admin/portfolio`
2. Look for **"Connected to Database"** status (green)
3. If still offline, click **"Test Connection"** button
4. Try editing a project to test save functionality

### 📊 **Connection Status Indicators**

| Status | Meaning | Action |
|--------|---------|--------|
| 🟢 **Connected to Database** | ✅ All working | Continue editing |
| 🔴 **Offline Mode** | ❌ No database | Check env vars |
| 🟡 **Checking connection...** | ⏳ Testing | Wait for result |

### 🔍 **Common Issues & Solutions**

#### **Issue**: "Missing env vars"
**Solution**: Environment variables not set in Netlify
- ✅ **Fixed**: Already configured for your site

#### **Issue**: "Connection error" 
**Solution**: Network or Supabase issue
- Try "Test Connection" button
- Check Supabase dashboard status
- Verify your project is active

#### **Issue**: "Changes saved locally only"
**Solution**: Offline fallback is working
- Changes are preserved in localStorage
- Will sync when connection is restored
- No data loss

### 🌟 **Expected Behavior**

#### **Local Development**
- ✅ Real-time sync with database
- ✅ Immediate UI updates
- ✅ Cross-tab synchronization

#### **Production (Netlify)**
- ✅ Full CMS functionality
- ✅ Database integration
- ✅ Real-time updates
- ✅ Offline fallback

### 🆘 **Still Having Issues?**

1. **Check browser console** for error messages
2. **Try incognito mode** to avoid cache issues
3. **Force refresh** your admin page
4. **Contact support** with specific error messages

Your database connection should now be working properly! 🎉

## 📱 **Quick Test Checklist**

- [ ] Visit https://parth-portfolio-app.netlify.app/admin/portfolio
- [ ] See "Connected to Database" (green status)
- [ ] Edit any project title
- [ ] Click Save
- [ ] Check that change appears on main portfolio page
- [ ] Verify real-time sync is working

**All systems should now be operational!** ✅
