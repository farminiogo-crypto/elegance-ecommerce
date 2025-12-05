# ÉLÉGANCE E-Commerce - Comprehensive QA Testing Guide

## ✅ Pre-Flight Checklist

### Dependencies Status
- ✅ **Gemini SDK**: Using `@google/generative-ai` ^0.21.0
- ✅ **Database**: Prisma with SQLite
- ✅ **Framework**: Next.js 14.2.5 + React 18.3.1
- ✅ **TypeScript**: 5.6.0

### Environment Variables Required
```env
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=your_actual_api_key_here
ADMIN_EMAIL=admin@elegance.com
ADMIN_PASSWORD=admin123
```

**Important**: 
- App works WITHOUT `GEMINI_API_KEY` (falls back to rule-based mode)
- With valid key: AI Stylist features activate in Chat & Fit Assistant

---

## 🧪 Test Scenarios

### 1. CHAT WIDGET - Dual Mode Testing

#### Test Messages (Both AI & Rule-Based Modes)

**Purchase Intent - Arabic:**
```
عايز طقم سمارت كاجوال رجالي للجامعة
```
**Expected**:
- ✅ Detects: gender=men, style=smart-casual
- ✅ Shows 3-5 product cards IF products exist
- ✅ NO cards if no matching products
- ✅ Friendly message explaining availability

**Purchase Intent - Arabic Female:**
```
عايزة فستان سواريه بسيط لجسم كمثري بميزانية 2000 جنيه
```
**Expected**:
- ✅ Detects: gender=women, category=dress, style=evening, bodyShape=pear, budget=2000
- ✅ Shows filtered products under 2000 EGP
- ✅ Includes body shape advice

**General Styling - English:**
```
What suits a pear body shape?
```
**Expected**:
- ✅ Returns styling advice ONLY
- ✅ NO product cards (general intent)
- ✅ Educational content about pear body shape

**FAQ - Returns Policy:**
```
سياسة الاسترجاع عندكم إيه؟
```
**Expected**:
- ✅ Returns FAQ answer (14-day return policy details)
- ✅ NO product cards (FAQ intent)

**FAQ - Payment Methods:**
```
طرق الدفع المتاحة؟
```
**Expected**:
- ✅ Lists payment options (Visa, MasterCard, COD)
- ✅ NO product cards

#### Chat Widget Behavior Checklist

- [ ] **Mode Toggle**: Can switch between 🤖 AI and 📋 Rules modes
- [ ] **Language**: Auto-detects Arabic/English
- [ ] **Typing Indicator**: Shows while processing
- [ ] **AI Fallback**: If Gemini fails, shows "(Using backup assistant)" and uses rules
- [ ] **Product Cards**: Only appear when `reason === 'purchase'` AND products exist
- [ ] **Not Available**: Shows friendly "no products" message without cards
- [ ] **Dark Mode**: Chat panel adapts to theme correctly
- [ ] **Mobile**: Bottom sheet on narrow screens
- [ ] **Persistence**: Chat history saves to localStorage

---

### 2. FIT ASSISTANT + AI STYLIST NOTES

#### Test Case 1: Female Evening Style
**Input**:
- Gender: Women
- Body Shape: Pear
- Style: Evening Classic
- Budget Max: 2000 EGP

**Expected**:
- ✅ Rule-based engine returns filtered products
- ✅ Products are women's, evening style, ≤2000 EGP
- ✅ AI Stylist Notes box appears (if API key valid)
- ✅ Notes explain why these products suit pear shape
- ✅ NO errors if API fails (just hide notes)

#### Test Case 2: Male Smart Casual
**Input**:
- Gender: Men
- Body Shape: Rectangle
- Style: Smart Casual
- Size: L

**Expected**:
- ✅ Returns men's smart-casual products
- ✅ Size L available in results
- ✅ AI notes (if enabled) suggest styling tips for rectangle body
- ✅ Graceful degradation without Gemini

---

### 3. ADMIN DASHBOARD - Full CRUD

#### Authentication
- [ ] **Login**: `/admin/login` requires correct email/password
- [ ] **Protection**: `/admin` redirects to login if not authenticated
- [ ] **Middleware**: Routes under `/admin/**` are protected
- [ ] **Logout**: Clears session/cookie correctly

#### Categories Management (`/admin/categories`)
- [ ] **View**: Lists all categories with slug and genderScope
- [ ] **Create**: Add new category (e.g., "Sportswear", slug: "sportswear", scope: "unisex")
- [ ] **Validation**: Cannot create duplicate slugs
- [ ] **Usage Check**: Products using a category are shown

#### Collections Management (`/admin/collections`)
- [ ] **View**: Lists collections with product count
- [ ] **Create**: Add new collection (e.g., "Spring 2025 Capsule")
- [ ] **Fields**: Name, slug, description, imageUrl, isActive
- [ ] **Filter**: Can filter products by collection on `/shop`

#### Products Management (`/admin/products`)
- [ ] **List View**: Shows all products in table format
- [ ] **Add New**: `/admin/products/new` form works
- [ ] **Edit**: `/admin/products/[id]/edit` pre-fills data
- [ ] **Delete**: Soft delete (sets `isActive=false`)
- [ ] **Image Upload**:
   - Upload file via `/api/admin/upload-image`
   - Stores in `/public/uploads/`
   - Returns valid imageUrl
   - Image visible on frontend
- [ ] **Category Dropdown**: Dynamically loaded from `/api/categories`
- [ ] **Validation**: Required fields enforced (name, gender, price)

#### New Product E2E Test
1. Create category: "Sportswear" (slug: `sportswear`)
2. Create collection: "Active Spring 2025"
3. Add product:
   - Name: "Performance Joggers"
   - Gender: Men
   - Category: Sportswear
   - Price: 899 EGP
   - Upload image
4. Verify product appears on `/shop?gender=men&category=sportswear`
5. Verify image loads correctly
6. Verify price shows as "899 EGP"

---

### 4. RESPONSIVE DESIGN

#### Breakpoints to Test
| Viewport | Width | Test Focus |
|----------|-------|------------|
| **Mobile** | 375px | Header nav collapses, Filter sidebar becomes bottom sheet, Chat FAB position |
| **Tablet** | 768px | Grid adjusts (2 columns), Filters visible, Admin tables scroll |
| **Desktop** | 1024px+ | Full layout, 4-column grid, Sidebar filters fixed |

#### Components to Check
- [ ] **Header**: Logo + nav + theme toggle + cart icon
- [ ] **Hero**: Background image scales correctly
- [ ] **Shop Filters**: Responsive sidebar (drawer on mobile)
- [ ] **Product Grid**: 1 col → 2 col → 3 col → 4 col
- [ ] **Chat Widget**: Full panel on desktop, bottom sheet on mobile
- [ ] **Admin Tables**: Horizontal scroll on narrow screens
- [ ] **Product Form**: Stacks vertically on mobile

---

### 5. DARK MODE

#### Toggle Test
- [ ] Click theme icon in header
- [ ] `<html data-theme="dark">` attribute changes
- [ ] Colors invert smoothly (no flash)

#### Visual Check
- [ ] **Surfaces**: Background goes dark (#1a1a1a range)
- [ ] **Text**: High contrast (white/light gray on dark)
- [ ] **Buttons**: Accent color remains visible
- [ ] **Chat Bubbles**: User vs Assistant contrast maintained
- [ ] **Admin Dashboard**: Forms and tables readable in dark mode
- [ ] **Images**: Product images don't lose visibility

---

## 🐛 Known Issues & Fixes

### Issue: Lint Warnings (img tags)
**Status**: ⚠️ Non-blocking  
**Files**: `ProductCard.tsx`, `cart/page.tsx`, `shop/[id]/page.tsx`, `ProductForm.tsx`  
**Solution**: Replace `<img>` with Next.js `<Image>` component for optimization  
**Priority**: Low (doesn't break build)

### Issue: Missing GEMINI_API_KEY
**Status**: ✅ Handled  
**Behavior**:
- `/api/ai-stylist` returns 500 error
- Chat Widget shows fallback message
- Fit Assistant hides "Stylist Notes" box
- App continues working normally

---

## 📋 Final Verification Checklist

Before releasing:

- [ ] `npm run lint` - No errors (warnings OK)
- [ ] `npm run build` - Succeeds
- [ ] Test with **NO** `GEMINI_API_KEY` - Rule-based mode works
- [ ] Test with **VALID** `GEMINI_API_KEY` - AI features work
- [ ] Admin can create Category → Collection → Product E2E
- [ ] New product visible on frontend `/shop`
- [ ] Chat works in both modes (AI + Rules)
- [ ] Fit Assistant shows products + optional AI notes
- [ ] Dark mode toggle works
- [ ] Mobile layout doesn't break
- [ ] No credentials exposed in frontend code

---

## 🚀 Quick Start for Testing

```bash
# 1. Install
npm install

# 2. Setup database
npx prisma migrate dev
npx prisma db seed

# 3. Configure .env
# Add GEMINI_API_KEY if testing AI features

# 4. Run
npm run dev

# 5. Test URLs
# Frontend: http://localhost:3000
# Admin: http://localhost:3000/admin/login
# API Docs: http://localhost:3000/api/ai-stylist (POST)
```

### Test Credentials
- **Admin Email**: admin@elegance.com
- **Admin Password**: admin123

---

## 📝 Test Results Template

| Feature | Status | Notes |
|---------|--------|-------|
| Chat - Rules Mode | ✅ / ❌ | |
| Chat - AI Mode | ✅ / ❌ | |
| Fit Assistant | ✅ / ❌ | |
| Admin Login | ✅ / ❌ | |
| Category CRUD | ✅ / ❌ | |
| Product CRUD | ✅ / ❌ | |
| Image Upload | ✅ / ❌ | |
| Responsive Mobile | ✅ / ❌ | |
| Dark Mode | ✅ / ❌ | |
| Build Success | ✅ / ❌ | |

---

**Last Updated**: 2025-12-03  
**QA Engineer**: Automated Testing Suite  
**Version**: 1.0.0
