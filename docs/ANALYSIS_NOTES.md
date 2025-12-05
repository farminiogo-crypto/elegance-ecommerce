# Analysis Notes - Deep Audit & Fixes

## 1. Architecture Overview
- **Stack**: Next.js 14, TypeScript, Prisma (SQLite), Gemini AI.
- **Models**: Product, Category, Collection, User, Brand.
- **Chat**: Hybrid (Rule-based `chatEngine.ts` + AI Stylist API).

## 2. Problems Found & Gaps

### Categories
- **Schema Constraint**: `Category.slug` is currently `@unique` globally. This prevents having "Accessories" (men) and "Accessories" (women) with the same slug `accessories`.
    - *Fix*: Remove `@unique` from `slug` and add `@@unique([slug, genderScope])`.
- **Validation**: API checks for duplicates manually, but DB constraint would fail first if slug is duplicated.

### Products & Slugs
- **Slug Generation**: Logic exists and seems robust (incremental counter).
- **One-Size**: Field exists. Need to ensure API forces `sizes: []` when `oneSize` is true.
- **SQLite Limitation**: Prompt asks for `availableSizes String[]`, but SQLite doesn't support scalar lists. We must stick to `String` (JSON) and handle parsing/stringifying in API/UI.

### Chat & Fit Assistant
- **Intent Detection**: Current logic is good but can be structured better as per prompt (`ChatIntent` type).
- **Watch/Accessory Handling**: Logic exists but can be sharpened with specific `isWatchProduct` helpers to ensure they appear when requested and don't appear randomly.
- **AI Hallucination**: Prompt was updated, but we should double-check the "snapshot" logic in `ChatWidget` to ensure only filtered products are sent.

### Admin AI
- **Helper**: Exists and uses Gemini. Looks good.

## 3. Implementation Plan

### Phase 1: Schema & Data
1.  Modify `Category` model in `prisma/schema.prisma`.
2.  Run migration `fix_category_constraints`.

### Phase 2: Logic Refinement
1.  **Chat Engine**: Refactor `src/features/chat/chatEngine.ts` to implement requested types and helpers (`isWatchProduct`, `isAccessoryCategory`).
2.  **Product API**: Ensure `oneSize` logic clears sizes array.
3.  **Admin UI**: Verify `ProductForm` handles AI response and one-size toggle correctly.

### Phase 3: Verification
1.  Automated: Lint & Build.
2.  Manual: Create duplicate category name (diff scope), create watch, test chat.
