# ÉLÉGANCE E-Commerce - Environment Variables

This document lists all environment variables required by the application.

---

## Required Variables

| Variable | Purpose | Required | Example |
|----------|---------|----------|---------|
| `DATABASE_URL` | Prisma database connection string | ✅ Yes | `file:./dev.db` |
| `GEMINI_API_KEY` | Google Gemini AI API key for AI features | ✅ Yes (for AI) | `AIza...` |
| `ADMIN_EMAIL` | Admin login email | ✅ Yes | `admin@elegance.com` |
| `ADMIN_PASSWORD` | Admin login password | ✅ Yes | `your_secure_password` |

---

## Variable Details

### `DATABASE_URL`
- **Purpose**: Prisma ORM database connection
- **Where used**: `prisma/schema.prisma`, all API routes
- **Default (local)**: `file:./dev.db`
- **Production note**: SQLite uses local file storage. On Netlify's ephemeral filesystem, data **will not persist** across deployments. For production, consider migrating to PostgreSQL (Neon, Supabase) or MySQL (PlanetScale).

### `GEMINI_API_KEY`
- **Purpose**: Powers AI features (AI Stylist, Product Helper)
- **Where used**: 
  - `src/app/api/ai-stylist/route.ts`
  - `src/app/api/admin/ai-product-helper/route.ts`
- **Get key at**: https://aistudio.google.com/app/apikey
- **Security**: Server-side only, never exposed to browser

### `ADMIN_EMAIL`
- **Purpose**: Admin dashboard authentication
- **Where used**: `src/app/api/admin/login/route.ts`, `src/app/api/auth/login/route.ts`
- **Security**: Server-side only

### `ADMIN_PASSWORD`
- **Purpose**: Admin dashboard authentication
- **Where used**: Same as ADMIN_EMAIL
- **Security**: Server-side only, use a strong password in production

---

## Auto-set Variables (by Netlify)

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | Set to `production` automatically |
| `NODE_VERSION` | Set via `netlify.toml` or `.nvmrc` |

---

## Setting Variables in Netlify

1. Go to your Netlify site dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Add each variable listed above
4. Redeploy the site for changes to take effect

---

## ⚠️ Important: SQLite Limitation

This project uses **SQLite** with a local file (`dev.db`). On Netlify:
- The database file is **ephemeral** (reset on each deploy)
- Data entered in production **will not persist**

**Recommended for production:**
- Migrate to a hosted database (PostgreSQL/MySQL)
- Update `prisma/schema.prisma` datasource provider
- Update `DATABASE_URL` to the hosted database connection string
