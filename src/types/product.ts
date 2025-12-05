// src/types/product.ts

// Core domain types for ÉLÉGANCE products.
// These are shared by the catalog, recommendation engine, and UI.

export type Gender = 'men' | 'women';

export type BodyShape =
  | 'pear'
  | 'apple'
  | 'hourglass'
  | 'rectangle'
  | 'invertedTriangle'
  | 'plusSize'
  | 'petite'
  | 'tall';

export type StyleTag =
  | 'classic-minimal'
  | 'business-formal'
  | 'smart-casual'
  | 'evening-classic'
  | 'casual-elegant';

export type Fit = 'slim' | 'regular' | 'relaxed' | 'tailored' | 'oversized';

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type Color =
  | 'black'
  | 'white'
  | 'offWhite'
  | 'ivory'
  | 'cream'
  | 'beige'
  | 'camel'
  | 'navy'
  | 'charcoal'
  | 'grey'
  | 'lightGrey'
  | 'blue'
  | 'lightBlue'
  | 'burgundy'
  | 'forestGreen';

export type MainCategory =
  | 'shirt'
  | 'trousers'
  | 'jeans'
  | 'blazer'
  | 'knitwear'
  | 'outerwear'
  | 'dress'
  | 'skirt'
  | 'blouse'
  | 'accessories'
  | 'sportswear';

export type CurrencyCode = 'SAR' | 'USD' | 'EUR' | 'EGP';

export interface Product {
  id: string;
  name: string;
  slug: string;
  gender: Gender;
  mainCategory: MainCategory;
  subCategory?: string;
  styleTags: StyleTag[];
  recommendedFor: BodyShape[];
  fit: Fit;
  sizes: Size[];
  colors: Color[];
  price: number;
  currency: CurrencyCode;
  imageUrl: string; // Local path under /public/images/...
  shortDescription: string;
  longDescription: string;

  // Optional flags used by UI (e.g. badges on cards)
  isNew?: boolean;
  isBestSeller?: boolean;

  // Admin dashboard fields
  collection?: string; // e.g. "Sportswear SS25", "Accessories"
  isCustom?: boolean;  // true for admin-created products
  oneSize?: boolean;   // true for accessories or one-size items

  // AI Content Fields
  descriptionEn?: string;
  descriptionAr?: string;
  seoTitle?: string;
  seoSlug?: string;
  aiNotes?: string;
}

export interface ProductInput extends Omit<Product, 'id' | 'mainCategory'> {
  id?: string;
  mainCategory?: MainCategory | string; // Optional in input, we prefer mainCategoryId
  mainCategoryId?: string; // The UUID of the category
  categoryName?: string; // Optional: for smart category creation
}
