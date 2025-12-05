/*
  Warnings:

  - Added the required column `slug` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "mainCategoryId" TEXT NOT NULL,
    "subCategory" TEXT,
    "styleTags" TEXT NOT NULL,
    "recommendedFor" TEXT NOT NULL,
    "fit" TEXT NOT NULL,
    "sizes" TEXT NOT NULL,
    "colors" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'EGP',
    "imageUrl" TEXT NOT NULL,
    "shortDescription" TEXT,
    "longDescription" TEXT,
    "descriptionEn" TEXT,
    "descriptionAr" TEXT,
    "seoTitle" TEXT,
    "seoSlug" TEXT,
    "aiNotes" TEXT,
    "collectionId" TEXT,
    "brandId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isNew" BOOLEAN NOT NULL DEFAULT false,
    "isBestSeller" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_mainCategoryId_fkey" FOREIGN KEY ("mainCategoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("aiNotes", "brandId", "collectionId", "colors", "createdAt", "currency", "descriptionAr", "descriptionEn", "fit", "gender", "id", "imageUrl", "isActive", "isBestSeller", "isNew", "longDescription", "mainCategoryId", "name", "price", "recommendedFor", "seoSlug", "seoTitle", "shortDescription", "sizes", "styleTags", "subCategory", "updatedAt") SELECT "aiNotes", "brandId", "collectionId", "colors", "createdAt", "currency", "descriptionAr", "descriptionEn", "fit", "gender", "id", "imageUrl", "isActive", "isBestSeller", "isNew", "longDescription", "mainCategoryId", "name", "price", "recommendedFor", "seoSlug", "seoTitle", "shortDescription", "sizes", "styleTags", "subCategory", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
