# ÉLÉGANCE E-Commerce - Netlify Deployment Guide

Step-by-step instructions to deploy your ÉLÉGANCE e-commerce site on Netlify.

---

## Prerequisites

- GitHub/GitLab/Bitbucket repository with your code
- Netlify account (free tier works)
- Environment variable values ready (see `docs/NETLIFY_ENV.md`)

---

## Deployment Steps

### 1. Connect Repository to Netlify

1. Log in to [Netlify](https://app.netlify.com/)
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose your Git provider and authorize access
4. Select the repository containing your ÉLÉGANCE project

### 2. Configure Build Settings

Netlify should auto-detect settings from `netlify.toml`, but verify:

| Setting | Value |
|---------|-------|
| **Build command** | `npm run build` |
| **Publish directory** | *(leave empty)* |
| **Node version** | `20` (from `.nvmrc`) |

> ⚠️ **Important**: Do NOT manually set publish directory. The `@netlify/plugin-nextjs` plugin handles this automatically.

### 3. Set Environment Variables

In Netlify dashboard: **Site settings** → **Environment variables**

Add these variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | `file:./dev.db` |
| `GEMINI_API_KEY` | Your Gemini API key |
| `ADMIN_EMAIL` | `admin@elegance.com` (or your email) |
| `ADMIN_PASSWORD` | Your secure password |

### 4. Deploy

Click **"Deploy site"** and wait for the build to complete.

---

## Post-Deployment Verification

### Check Health Endpoint

After deployment, visit:
```
https://your-site.netlify.app/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-12-05T00:00:00.000Z",
  "version": "1.0.0",
  "environment": "production"
}
```

### Test Key Pages

| Page | URL |
|------|-----|
| Homepage | `/` |
| Shop | `/shop` |
| Admin Login | `/admin/login` |
| Fit Assistant | `/fit-assistant` |

---

## Redeployment

### Trigger Redeploy

1. **From Netlify UI**: Go to **Deploys** → **Trigger deploy** → **Deploy site**
2. **From Git**: Push changes to your main branch

### Clear Cache & Redeploy

If you encounter stale data issues:
1. Go to **Deploys** → **Trigger deploy** → **Clear cache and deploy site**

---

## Troubleshooting

### Build Fails with "Cannot find module"

```bash
# Ensure dependencies are installed
npm ci
npm run build
```

### API Routes Return 500

Check that environment variables are set correctly in Netlify dashboard.

### Database Not Persisting Data

This is expected behavior with SQLite on Netlify. For persistent data, migrate to a hosted database like:
- [Neon](https://neon.tech/) (PostgreSQL)
- [PlanetScale](https://planetscale.com/) (MySQL)
- [Supabase](https://supabase.com/) (PostgreSQL)

### Images Not Loading

Ensure images are in the `public/` directory or use external URLs.

---

## Architecture Notes

- **Runtime**: SSR via `@netlify/plugin-nextjs`
- **Node Version**: 20 (specified in `.nvmrc`)
- **Build Output**: Handled by Netlify Next.js plugin
- **API Routes**: Deployed as Netlify Functions automatically

---

## Quick Commands Reference

```bash
# Local development
npm run dev

# Test production build locally
npm run build && npm run start

# View Netlify CLI logs (if installed)
netlify logs:function api-health
```
