# One Size Products Implementation Guide

## Overview
This document explains the implementation of "One Size" products (e.g., watches, accessories) in the ÉLÉGANCE system.

---

## 1. Database Schema (Prisma)

**Product Model:**
- `oneSize` (Boolean, default: `false`): Flag indicating one-size product.
- `sizes` (String): JSON-stringified array.
  - If `oneSize = true` → stored as `"[]"` (empty array).
  - If `oneSize = false` → stored as `["S", "M", "L"]` etc.

---

## 2. API Logic

### POST `/api/products`
1. Accepts `oneSize` boolean from payload.
2. If `oneSize === true`:
   - Forces `sizes` to `[]` before saving.
3. If `oneSize === false`:
   - Validates `sizes.length > 0` (but PATCH is more lenient, see below).

### PATCH `/api/products/[id]`
1. Accepts partial updates.
2. Explicitly builds update data object with only valid Prisma fields:
   - **Excluded fields:** `categoryName`, `mainCategory` (slug), and other non-model keys.
3. If `oneSize === true`:
   - Forces `sizes = "[]"`.
4. If `oneSize === false` and `sizes` is provided:
   - Validates at least one size is present, otherwise returns 400 error.

**Key Fix:** The PATCH handler no longer uses `{ ...body }` spread, which was causing Prisma to fail with "Unknown argument 'categoryName'" errors.

---

## 3. Admin UI (ProductForm)

### Form State
- `oneSize` (boolean): Checkbox labeled "One Size Only".
- `sizes` (array): Size checkboxes (XS, S, M, L, XL, XXL).

### Behavior
- **When `oneSize` is checked:**
  - Size checkboxes are hidden/disabled.
  - `sizes` array is cleared to `[]`.
- **When `oneSize` is unchecked:**
  - Size checkboxes become visible.
  - User must select at least one size.

### Validation (on Submit)
```typescript
if (!formData.oneSize && formData.sizes.length === 0) {
    alert('Please select at least one size, or check "One Size Only".');
    return;
}
```

### Payload
```typescript
{
  oneSize: true,
  sizes: [], // Empty array for one-size products
  mainCategoryId: "<uuid>", // Category ID, not slug
  // ... other fields
}
```

**Note:** `categoryName` is only sent when creating a NEW category (not when selecting an existing one).

---

## 4. Frontend (Storefront)

### Product Detail Page (`/shop/[slug]`)
```tsx
{product.oneSize ? 'One Size' : sizes.join(', ')}
```

### Add to Cart (`AddToCartButton.tsx`)
- If `product.oneSize === true`:
  - Displays "One Size (Fits most)".
  - Add to Cart works without size selection.
- If `product.oneSize === false`:
  - Requires user to select a size before adding.

---

## 5. Chat & AI Integration

- `isWatchProduct(product)`: Returns `true` if name/description contains watch keywords.
- Watches are automatically detected via keywords: `['ساعة', 'ساعه', 'ساعات', 'watch', 'watches']`.
- Watch requests are boosted in product scoring (+5 points for watch products).

---

## 6. Manual Testing Checklist

1. **Create One-Size Product:**
   - Name: "Men's Classic Watch"
   - Category: Accessories (men or unisex)
   - Check "One Size Only"
   - Leave sizes empty
   - Save → Success (no error)

2. **Edit Existing Product:**
   - Toggle `oneSize` from off to on → Sizes should clear, save succeeds.
   - Toggle `oneSize` from on to off → Must select at least one size.

3. **Storefront:**
   - View `/shop/<watch-slug>` → Should show "One Size".
   - Add to Cart → Works without size selection.

4. **Chat:**
   - Ask: "عايز ساعة رجالي" → Should show watch product cards.
