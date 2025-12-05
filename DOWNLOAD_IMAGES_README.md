# ÉLÉGANCE Product Images - Manual Workflow

> ⚠️ **IMPORTANT UPDATE**: This download script system is now **DISABLED**.

## Current Image Management

Product images are now **manually generated** (e.g., using Gemini or other AI tools) and saved directly to the local filesystem.

### Image Locations

- **Men's products**: `/public/images/products/men/`
- **Women's products**: `/public/images/products/women/`

### Naming Convention

Each image file must match the product ID:
- Product ID: `men-shirt-01` → Image file: `men-shirt-01.jpg`
- Product ID: `women-dress-02` → Image file: `women-dress-02.jpg`

### How to Add/Update Images

1. **Generate** the image using your preferred tool (Gemini, Midjourney, DALL-E, etc.)
2. **Save** it with the exact filename: `{product-id}.jpg`
3. **Place** it in the correct folder:
   - Men's → `/public/images/products/men/`
   - Women's → `/public/images/products/women/`

That's it! The Next.js app will automatically serve the image from the public directory.

## Historical Reference

This directory contains historical files from when images were downloaded from Unsplash:

- **`download-images.mjs`** - Download script (now DISABLED with guard)
- **`download_images.py`** - Python version (deprecated)
- **`tools/image-sources/elegance-product-images.csv`** - Product-to-URL mapping (kept for reference)

### Why These Files Are Kept

They serve as documentation of the previous workflow and may be useful for understanding the image requirements or as a reference for future projects.

### Important Warnings

- ❌ **DO NOT run `download-images.mjs`** - It is disabled to prevent overwriting your manually created images
- ❌ **DO NOT rely on the CSV** - It is not used by the runtime application
- ✅ **DO manage images manually** - This gives you full control over image quality and content

## Verification

To verify all images are in place:

```bash
# Check men's images (should show 20 files)
ls -1 public/images/products/men/*.jpg | wc -l

# Check women's images (should show 20 files)
ls -1 public/images/products/women/*.jpg | wc -l
```

## Technical Details

### Image Path Pattern

In `src/data/products.ts`, each product has an `imageUrl` that follows this pattern:

```typescript
// For men's products
imageUrl: '/images/products/men/{id}.jpg'

// For women's products
imageUrl: '/images/products/women/{id}.jpg'
```

### No Runtime Dependencies

- No external API calls
- No download scripts executed at runtime
- All images are static assets
- Served directly from `/public` by Next.js

---

**Last Updated**: November 2025  
**Status**: Manual image management (download system disabled)
