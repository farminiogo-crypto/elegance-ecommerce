# Categories & Accessories Fix Implementation

## Overview
This document explains the revised Category system supporting duplicate slugs across gender scopes, and how products link to categories by ID.

---

## 1. Database Schema (Category Model)

```prisma
model Category {
  id          String    @id @default(uuid())
  name        String
  slug        String
  genderScope String    // 'men' | 'women' | 'unisex'
  products    Product[]

  @@unique([slug, genderScope])
}
```

### Key Points:
- `slug` is **NOT** globally unique.
- `@@unique([slug, genderScope])` allows:
  - `Accessories` (slug: `accessories`, genderScope: `unisex`)
  - `Accessories` (slug: `accessories`, genderScope: `men`)
  - Both can exist simultaneously.

---

## 2. Product-Category Linking

**Product Model:**
```prisma
model Product {
  mainCategoryId String
  mainCategory   Category @relation(fields: [mainCategoryId], references: [id])
}
```

- Products link via `mainCategoryId` (UUID), not slug.
- This prevents ambiguity when multiple categories share the same slug.

---

## 3. API Logic

### POST `/api/products`
1. Accepts either:
   - `mainCategoryId` (preferred): UUID of the category.
   - `mainCategory` (fallback): Slug to look up.
   - `categoryName` (auto-create): Creates a new category if provided.

2. Category Resolution:
   ```typescript
   // If ID provided, use it directly
   if (body.mainCategoryId) {
     categoryId = body.mainCategoryId;
   }
   // Otherwise, find by slug + gender
   else if (body.mainCategory) {
     const cat = await prisma.category.findFirst({
       where: {
         slug: body.mainCategory,
         OR: [
           { genderScope: productGender },
           { genderScope: 'unisex' }
         ]
       }
     });
     if (cat) categoryId = cat.id;
   }
   ```

3. Gender Validation:
   - Category scope must match product gender OR be `unisex`.
   - Mismatch returns 400 error with clear message.

### PATCH `/api/products/[id]`
- Same resolution logic.
- Explicitly builds update object with only valid Prisma fields.
- **Does NOT pass `categoryName` or `mainCategory` to Prisma.**

### POST `/api/categories`
- Validates unique constraint `(slug, genderScope)`.
- Returns 400 if duplicate found.

---

## 4. Admin UI

### ProductForm Category Selection
```tsx
<select value={formData.categoryId} onChange={handleCategoryChange}>
  <option value="">Select Category</option>
  {filteredCategories.map(cat => (
    <option key={cat.id} value={cat.id}>
      {cat.name} ({cat.genderScope})
    </option>
  ))}
</select>
```

- Dropdown shows `"Accessories (men)"`, `"Accessories (unisex)"`, etc.
- Stores `category.id` in form state.
- Payload sends `mainCategoryId`, not slug.

### Category Filtering
```typescript
const filteredCategories = categories.filter(c =>
  c.genderScope === formData.gender || c.genderScope === 'unisex'
);
```
- Only shows categories compatible with selected product gender.

---

## 5. Chat & Fit Assistant

### Category Detection
```typescript
// chatEngine.ts
[['ساعة', 'watch', 'accessories', 'اكسسوار'], 'accessories' as MainCategory]
```

### Helper Functions
```typescript
const isAccessoryCategory = (slug?: string) =>
  !!slug && slug.startsWith('accessories');

const isWatchProduct = (p: Product) =>
  /watch|ساعة|ساعه|ساعات/i.test(p.name ?? '');
```

### Product Scoring
- Accessories/watches get +1 bonus to avoid body-shape penalty.
- Watch requests get +5 boost for matching products.

---

## 6. Common Issues & Solutions

### "Invalid Category" Error
**Cause:** `mainCategoryId` was missing or invalid.
**Fix:** Admin form now sends `mainCategoryId` (UUID) from dropdown.

### "Unknown argument 'categoryName'" Prisma Error
**Cause:** PATCH handler was passing all body fields to Prisma.
**Fix:** PATCH now explicitly builds update object with only model fields.

### Duplicate Category Creation
**Prevented by:** `@@unique([slug, genderScope])` constraint.
**API Response:** 400 "Category already exists for this scope".

---

## 7. Manual Testing Checklist

1. **Categories Page:**
   - Create "Accessories" with scope "men".
   - Create "Accessories" with scope "unisex".
   - Both should exist without error.

2. **Product Creation:**
   - Select "Accessories (men)" from dropdown.
   - Save product → Success (no "Invalid Category" error).

3. **Product Edit:**
   - Change category from Shirts to Accessories.
   - Save → Success.

4. **Chat:**
   - Ask for "watch" → Shows watch products.
   - Ask for "trousers" → Does NOT show watches.
