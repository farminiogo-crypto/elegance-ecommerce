# Image Sources - Documentation Only

> ⚠️ **IMPORTANT**: This directory is now **documentation only**.  
> The runtime application **does NOT depend** on these CSV files or download scripts.

## Current Image Management

All product images are now **manually generated and managed** as static assets:

- **Location**: `/public/images/products/men` and `/public/images/products/women`
- **Format**: Each image follows the pattern `{product-id}.jpg`
  - Example: `men-shirt-01.jpg`, `women-dress-01.jpg`
- **Generation**: Images are created using tools like Gemini or other AI image generators
- **No automation**: Images are NOT downloaded from Unsplash or any external source at runtime

## File Structure

```
public/images/products/
├── men/
│   ├── men-shirt-01.jpg
│   ├── men-shirt-02.jpg
│   ├── men-blazer-12.jpg
│   └── ... (20 total)
└── women/
    ├── women-dress-01.jpg
    ├── women-dress-02.jpg
    ├── women-blazer-13.jpg
    └── ... (20 total)
```

## Historical Reference

This directory contains:

1. **`elegance-product-images.csv`** - Historical mapping of products to image sources (kept for reference)
2. **`README.md`** (this file) - Documentation

The CSV file was previously used with a download script (`download-images.mjs` in the project root), but this workflow is now **deprecated** in favor of manual image management.

## Adding New Images

To add or update product images:

1. Generate the image using your preferred tool (Gemini, Midjourney, etc.)
2. Save it with the exact filename matching the product ID: `{product-id}.jpg`
3. Place it in the appropriate folder:
   - Men's products → `/public/images/products/men/`
   - Women's products → `/public/images/products/women/`
4. Ensure the `imageUrl` in `src/data/products.ts` matches:
   ```typescript
   imageUrl: '/images/products/men/men-shirt-01.jpg'
   ```

## Important Notes

- ✅ Images are static assets served from `/public`
- ✅ No external API calls or downloads at runtime
- ✅ All images follow consistent naming: `{id}.jpg`
- ❌ Do NOT run `download-images.mjs` - it is disabled to protect your manual images
