/*
  Warnings:

  - A unique constraint covering the columns `[slug,genderScope]` on the table `Category` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Category_slug_key";

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_genderScope_key" ON "Category"("slug", "genderScope");
