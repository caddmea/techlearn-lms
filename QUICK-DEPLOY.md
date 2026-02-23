# 🚀 Quick Deploy to caddmate.com (Internal Use)

## Step 1: Push to GitHub (5 minutes)

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "TechLearn LMS - Ready for deployment"

# Create a new repository on GitHub:
# Go to https://github.com/new
# Name it: techlearn-lms
# Don't initialize with README (you already have code)

# Add remote and push
git remote add origin https://github.com/YOUR-USERNAME/techlearn-lms.git
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy to Vercel (10 minutes)

### 2.1 Import Project

1. Go to **https://vercel.com/new**
2. Sign in with GitHub
3. Click **"Import Git Repository"**
4. Select `techlearn-lms`

### 2.2 Configure Project

**Framework Preset**: Vite (auto-detected)  
**Root Directory**: `./`  
**Build Command**: `npm run build`  
**Output Directory**: `dist`

### 2.3 Add Environment Variables

Click **"Environment Variables"** and add:

```env
VITE_SUPABASE_URL=https://zewfdruirpsbghofspui.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpld2ZkcnVpcnBzYmdob2ZzcHVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU2NTE4MzAsImV4cCI6MjA1MTIyNzgzMH0.4rlNxMfYO8qNMVqLhZjKTq9dLPx4YmB0F8eS3xPqJdQ
VITE_API_URL=https://api.caddmate.com/api
```

*Note: We'll set up the backend API later*

### 2.4 Deploy

Click **"Deploy"** and wait (~2 minutes)

You'll get a URL like: `https://techlearn-lms.vercel.app`

---

## Step 3: Connect Domain (15-60 minutes)

### 3.1 Add Domain in Vercel

1. In Vercel project → **Settings → Domains**
2. Click **"Add"**
3. Enter: `caddmate.com`
4. Click **"Add"**

### 3.2 Configure DNS in GoDaddy

1. Go to **https://dcc.godaddy.com/domains**
2. Find `caddmate.com` → Click **DNS**
3. **Delete** existing A/CNAME records for `@` and `www` (if any)
4. **Add these records**:

**Record 1 (Root domain):**
```
Type: A
Name: @
Value: 76.76.21.21
TTL: 600 seconds
```

**Record 2 (WWW subdomain):**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: 600 seconds
```

5. Click **"Save"**

### 3.3 Wait for DNS Propagation

- DNS changes take **5-60 minutes**
- Vercel will auto-verify and provision SSL
- Check status in Vercel → Settings → Domains

---

## Step 4: Deploy Backend API (Option A - Vercel Serverless)

### 4.1 Prepare Backend

In your `techlearn-backend/` directory, create `vercel.json`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/index.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/index.ts"
    }
  ]
}
```

### 4.2 Push Backend to GitHub

```bash
cd techlearn-backend/

git init
git add .
git commit -m "TechLearn Backend"

# Create new repo: techlearn-backend on GitHub
git remote add origin https://github.com/YOUR-USERNAME/techlearn-backend.git
git branch -M main
git push -u origin main
```

### 4.3 Deploy Backend to Vercel

1. Go to **https://vercel.com/new**
2. Import `techlearn-backend`
3. Add environment variables:

```env
DATABASE_URL=postgresql://postgres.zewfdruirpsbghofspui:uitgrp00@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
JWT_SECRET=your-jwt-secret-here
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=techlearn-videos
R2_PUBLIC_DOMAIN=your-domain.r2.dev
FRONTEND_URL=https://caddmate.com
NODE_ENV=production
```

4. Deploy

### 4.4 Add API Subdomain

1. In backend Vercel project → **Settings → Domains**
2. Add: `api.caddmate.com`
3. Go to GoDaddy DNS
4. Add CNAME record:

```
Type: CNAME
Name: api
Value: cname.vercel-dns.com
TTL: 600 seconds
```

---

## Step 5: Update Frontend Environment

1. Go to frontend Vercel project → **Settings → Environment Variables**
2. Confirm `VITE_API_URL` is set to: `https://api.caddmate.com/api`
3. Go to **Deployments** tab
4. Click **⋮** on latest deployment → **"Redeploy"**

---

## Step 6: Configure Supabase OAuth

1. Go to **https://supabase.com/dashboard/project/zewfdruirpsbghofspui**
2. Navigate to **Authentication → URL Configuration**
3. Add to **Redirect URLs**:

```
https://caddmate.com
https://www.caddmate.com
https://caddmate.com/*
```

4. Set **Site URL**: `https://caddmate.com`
5. Click **"Save"**

---

## ✅ Test Your Deployment

Visit: **https://caddmate.com**

Test these features:
- ✅ Frontend loads with SSL
- ✅ Google OAuth login
- ✅ System Admin login (admin/uitgrp00)
- ✅ Demo accounts work
- ✅ Pending user approval workflow
- ✅ Video upload to R2

---

## 🎉 Done!

Your TechLearn LMS is now live at:
- **Frontend**: https://caddmate.com
- **Backend API**: https://api.caddmate.com

---

## 🔧 Troubleshooting

**Issue**: 404 errors on routes
- The `vercel.json` file should handle this automatically

**Issue**: CORS errors
- Make sure backend CORS allows `https://caddmate.com`

**Issue**: Google OAuth fails
- Double-check Supabase redirect URLs

**Issue**: Backend not responding
- Check backend logs in Vercel dashboard
- Verify all environment variables are set
