# 🚀 Quick Deployment Checklist (Internal Use)

## Pre-Deployment

- [ ] Push code to GitHub repository

## Frontend Deployment to Vercel

- [ ] Create new Vercel project from GitHub
- [ ] Set environment variables in Vercel:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_API_URL`
- [ ] Deploy and get temporary URL
- [ ] Test deployment at temporary URL

## Domain Configuration (GoDaddy → Vercel)

- [ ] Add `caddmate.com` in Vercel → Settings → Domains
- [ ] Configure DNS in GoDaddy:
  - A record: `@` → `76.76.21.21`
  - CNAME record: `www` → `cname.vercel-dns.com`
- [ ] Wait for DNS propagation (5-60 minutes)
- [ ] Verify SSL certificate is active

## Backend Deployment

- [ ] Deploy backend to Vercel or VPS
- [ ] Set all backend environment variables
- [ ] Configure subdomain `api.caddmate.com`
- [ ] Add CNAME record in GoDaddy: `api` → backend URL
- [ ] Test API health endpoint

## Post-Deployment Configuration

- [ ] Update Supabase OAuth redirect URLs
- [ ] Test Google OAuth login
- [ ] Test System Admin login (admin/uitgrp00)
- [ ] Test demo accounts
- [ ] Test pending user approval workflow
- [ ] Test video upload functionality

## Final Verification

- [ ] `https://caddmate.com` loads correctly
- [ ] SSL certificate is valid
- [ ] All authentication methods work
- [ ] No console errors
- [ ] Backend API responds correctly
- [ ] No hardcoded secrets in code

---

## 🆘 Quick Links

- **Vercel Dashboard**: https://vercel.com/dashboard
- **GoDaddy DNS**: https://dcc.godaddy.com/domains
- **Supabase Dashboard**: https://supabase.com/dashboard
- **Deployment Guide**: See DEPLOYMENT-GUIDE.md

---

**Estimated Time**: 30-60 minutes (including DNS propagation)