# TechLearn LMS Deployment Guide
## Deploying to caddmate.com via Vercel

---

## 📋 Prerequisites

Before deploying, ensure you have:

- ✅ GoDaddy account with `caddmate.com` domain
- ✅ GitHub account (to push your code)
- ✅ Vercel account (sign up at https://vercel.com)
- ✅ New Supabase credentials (old ones need rotation)
- ✅ New R2 API token (old one needs rotation)
- ✅ New JWT secret (old one needs rotation)

---

## 🔐 STEP 1: Rotate Your Secrets (CRITICAL)

**⚠️ Your secrets were leaked in previous chat sessions. Rotate them NOW:**

### 1.1 Rotate Supabase Credentials
1. Go to https://supabase.com/dashboard
2. Select your project: `zewfdruirpsbghofspui`
3. Navigate to **Settings → API**
4. Click **"Reset project API keys"** (or create a new project)
5. Copy the new:
   - Project URL: `https://[NEW-PROJECT-ID].supabase.co`
   - `anon/public` key

### 1.2 Rotate Cloudflare R2 API Token
1. Go to Cloudflare dashboard
2. Navigate to **R2 → Manage R2 API Tokens**
3. Delete the old token
4. Create a new token with:
   - **Permissions**: Object Read & Write
   - **TTL**: No expiry (or set expiry as needed)
5. Copy the new:
   - Account ID
   - Access Key ID
   - Secret Access Key

### 1.3 Generate New JWT Secret
Run this in your terminal to generate a secure random secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output — this is your new `JWT_SECRET`.

---

## 🚀 STEP 2: Deploy Frontend to Vercel

### 2.1 Push Code to GitHub

```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - TechLearn LMS"

# Create a new repository on GitHub
# Then add remote and push:
git remote add origin https://github.com/YOUR-USERNAME/techlearn-lms.git
git branch -M main
git push -u origin main
```

### 2.2 Deploy to Vercel

1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select your GitHub repository: `techlearn-lms`
4. Configure project settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)

5. **Add Environment Variables** (click "Environment Variables"):

```env
VITE_SUPABASE_URL=https://[NEW-PROJECT-ID].supabase.co
VITE_SUPABASE_ANON_KEY=your-new-anon-key-here
VITE_API_URL=https://api.caddmate.com/api
```

*Note: We'll set up the backend API at `api.caddmate.com` in Step 4*

6. Click **"Deploy"**

### 2.3 Wait for Deployment
- Vercel will build and deploy your app
- You'll get a temporary URL: `https://techlearn-lms.vercel.app`
- Test the deployment to ensure it works

---

## 🌐 STEP 3: Connect GoDaddy Domain to Vercel

### 3.1 Add Domain in Vercel

1. In your Vercel project, go to **Settings → Domains**
2. Click **"Add"**
3. Enter: `caddmate.com`
4. Vercel will provide DNS records to configure

### 3.2 Configure DNS in GoDaddy

1. Log in to your GoDaddy account
2. Go to **My Products → Domains**
3. Click **DNS** next to `caddmate.com`
4. **Delete existing A/CNAME records** for `@` and `www`
5. **Add new records** as provided by Vercel:

**For Root Domain (`caddmate.com`):**
```
Type: A
Name: @
Value: 76.76.21.21
TTL: 600 seconds
```

**For WWW Subdomain (`www.caddmate.com`):**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: 600 seconds
```

6. Click **"Save"**

### 3.3 Verify Domain in Vercel

1. Go back to Vercel → **Settings → Domains**
2. Wait for DNS propagation (5-60 minutes)
3. Vercel will automatically verify and provision SSL certificate
4. Once verified, your app will be live at `https://caddmate.com`

---

## 🖥️ STEP 4: Deploy Backend (Express API)

You have two options for hosting your Express backend:

### Option A: Deploy to Vercel (Recommended for simplicity)

**Create `/vercel.json` in your backend directory:**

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
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

**Deploy backend separately:**

1. Create a new GitHub repository: `techlearn-backend`
2. Push your backend code
3. Import to Vercel (new project)
4. Add environment variables:

```env
DATABASE_URL=postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]
JWT_SECRET=your-new-jwt-secret-here
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-new-access-key-id
R2_SECRET_ACCESS_KEY=your-new-secret-access-key
R2_BUCKET_NAME=techlearn-videos
R2_PUBLIC_DOMAIN=your-r2-public-domain.r2.dev
FRONTEND_URL=https://caddmate.com
```

5. After deployment, you'll get: `https://techlearn-backend.vercel.app`

**Configure custom subdomain:**

1. In backend Vercel project → **Settings → Domains**
2. Add: `api.caddmate.com`
3. Go to GoDaddy DNS settings
4. Add CNAME record:

```
Type: CNAME
Name: api
Value: cname.vercel-dns.com
TTL: 600 seconds
```

### Option B: Deploy to a VPS (DigitalOcean, AWS, etc.)

If you prefer traditional hosting:

1. Set up a VPS (Ubuntu 22.04 recommended)
2. Install Node.js, PM2, Nginx
3. Clone your backend repository
4. Set up environment variables in `.env`
5. Configure Nginx as reverse proxy
6. Point `api.caddmate.com` A record to your VPS IP
7. Set up SSL with Let's Encrypt

*Detailed VPS setup guide available if needed*

---

## 🔄 STEP 5: Update Frontend Environment Variables

After backend is deployed, update your frontend Vercel project:

1. Go to frontend Vercel project → **Settings → Environment Variables**
2. Edit `VITE_API_URL`:

```env
VITE_API_URL=https://api.caddmate.com/api
```

3. Click **"Save"**
4. **Redeploy** your frontend:
   - Go to **Deployments** tab
   - Click **⋮** on latest deployment
   - Click **"Redeploy"**

---

## ✅ STEP 6: Configure Supabase OAuth Redirect URLs

For Google OAuth to work in production:

1. Go to Supabase Dashboard → **Authentication → URL Configuration**
2. Add to **Redirect URLs**:

```
https://caddmate.com
https://www.caddmate.com
https://caddmate.com/auth/callback
```

3. Set **Site URL**: `https://caddmate.com`
4. Click **"Save"**

---

## 🧪 STEP 7: Test Your Deployment

### Test Checklist:

- [ ] Frontend loads at `https://caddmate.com`
- [ ] SSL certificate is active (green padlock)
- [ ] Google OAuth login works
- [ ] System Admin login works (admin/uitgrp00)
- [ ] Demo accounts work offline
- [ ] Backend API responds at `https://api.caddmate.com/api/health`
- [ ] Pending user approval workflow functions
- [ ] Video upload to R2 works
- [ ] All environment variables are set correctly

### Debug Common Issues:

**Issue**: 404 on frontend routes
- **Fix**: Vercel should auto-configure redirects for SPA. If not, add `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

**Issue**: CORS errors from backend
- **Fix**: Ensure backend allows `https://caddmate.com` in CORS settings:

```typescript
app.use(cors({
  origin: ['https://caddmate.com', 'https://www.caddmate.com'],
  credentials: true
}));
```

**Issue**: Google OAuth fails
- **Fix**: Double-check Supabase redirect URLs include your production domain

---

## 📊 STEP 8: Monitor and Optimize

### Vercel Analytics
1. Go to your project → **Analytics**
2. Enable **Web Analytics** (free tier)
3. Monitor page views, performance, etc.

### Backend Monitoring
- Set up error logging (Sentry, LogRocket)
- Monitor API response times
- Set up uptime monitoring (UptimeRobot, Pingdom)

---

## 🔒 STEP 9: Security Checklist

- [ ] All secrets rotated (Supabase, R2, JWT)
- [ ] No hardcoded secrets in code
- [ ] All secrets stored in Vercel Environment Variables
- [ ] HTTPS enforced on both frontend and backend
- [ ] CORS properly configured
- [ ] Rate limiting enabled on backend API
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection headers configured

---

## 📝 Final Notes

### Your Production URLs:
- **Frontend**: https://caddmate.com
- **Backend API**: https://api.caddmate.com
- **Supabase**: https://[NEW-PROJECT-ID].supabase.co
- **R2 CDN**: https://[YOUR-DOMAIN].r2.dev

### Environment Variables Summary:

**Frontend (Vercel):**
```env
VITE_SUPABASE_URL=https://[NEW-PROJECT-ID].supabase.co
VITE_SUPABASE_ANON_KEY=[NEW-ANON-KEY]
VITE_API_URL=https://api.caddmate.com/api
```

**Backend (Vercel/VPS):**
```env
DATABASE_URL=postgresql://...
JWT_SECRET=[NEW-SECRET]
R2_ACCOUNT_ID=[YOUR-ID]
R2_ACCESS_KEY_ID=[NEW-KEY-ID]
R2_SECRET_ACCESS_KEY=[NEW-SECRET-KEY]
R2_BUCKET_NAME=techlearn-videos
R2_PUBLIC_DOMAIN=[YOUR-DOMAIN].r2.dev
FRONTEND_URL=https://caddmate.com
PORT=4000
NODE_ENV=production
```

---

## 🆘 Need Help?

- **Vercel Documentation**: https://vercel.com/docs
- **Supabase Documentation**: https://supabase.com/docs
- **Cloudflare R2 Documentation**: https://developers.cloudflare.com/r2/

---

**🎉 Congratulations! Your TechLearn LMS is now live at https://caddmate.com**
