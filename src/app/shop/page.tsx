'use client';

import { useState } from 'react';
import { useAdminProducts } from '../../context/AdminProductsContext';
import ProductGrid from '../../components/product/ProductGrid';
import FilterSidebar from '../../components/product/FilterSidebar';
import Link from 'next/link';
import type { Gender, StyleTag, Size, BodyShape, MainCategory, Product } from '../../types/product';
import styles from './Shop.module.css';

interface ShopFilters {
  gender: Gender | 'all';
  categories: MainCategory[];
  styleTags: StyleTag[];
  sizes: Size[];
  bodyShapes: BodyShape[];
  priceMin: number;
  priceMax: number;
}

function applyFilters(products: Product[], filters: ShopFilters): Product[] {
  return products.filter((p) => {
    // Gender filter
    if (filters.gender !== 'all' && p.gender !== filters.gender) {
      return false;
    }

    // Category filter
    if (filters.categories.length > 0 && !filters.categories.includes(p.mainCategory)) {
      return false;
    }

    // Style filter
    if (filters.styleTags.length > 0) {
      const hasMatchingStyle = filters.styleTags.some((style) =>
        p.styleTags.includes(style),
      );
      if (!hasMatchingStyle) return false;
    }

    // Size filter
    if (filters.sizes.length > 0) {
      const hasMatchingSize = filters.sizes.some((size) => p.sizes.includes(size));
      if (!hasMatchingSize) return false;
    }

    // Body shape filter
    if (filters.bodyShapes.length > 0) {
      const hasMatchingShape = filters.bodyShapes.some((shape) =>
        p.recommendedFor.includes(shape),
      );
      if (!hasMatchingShape) return false;
    }

    // Price filter
    if (filters.priceMin > 0 && p.price < filters.priceMin) {
      return false;
    }
    if (filters.priceMax > 0 && filters.priceMax < 10000 && p.price > filters.priceMax) {
      return false;
    }

    return true;
  });
}

export default function ShopPage() {
  // Get all products (base + admin) from context
  const { allProducts } = useAdminProducts();

  const [filters, setFilters] = useState<ShopFilters>({
    gender: 'all',
    categories: [],
    styleTags: [],
    sizes: [],
    bodyShapes: [],
    priceMin: 0,
    priceMax: 10000,
  });

  const filtered = applyFilters(allProducts, filters);

  const hasActiveFilters =
    filters.gender !== 'all' ||
    filters.categories.length > 0 ||
    filters.styleTags.length > 0 ||
    filters.sizes.length > 0 ||
    filters.bodyShapes.length > 0 ||
    (filters.priceMin > 0 && filters.priceMax < 10000);

  const clearAllFilters = () => {
    setFilters({
      gender: 'all',
      categories: [],
      styleTags: [],
      sizes: [],
      bodyShapes: [],
      priceMin: 0,
      priceMax: 10000,
    });
  };

  const removeFilter = (type: string, value?: string) => {
    switch (type) {
      case 'gender':
        setFilters({ ...filters, gender: 'all' });
        break;
      case 'category':
        setFilters({
          ...filters,
          categories: filters.categories.filter((c) => c !== value),
        });
        break;
      case 'style':
        setFilters({
          ...filters,
          styleTags: filters.styleTags.filter((s) => s !== value),
        });
        break;
      case 'size':
        setFilters({
          ...filters,
          sizes: filters.sizes.filter((s) => s !== value),
        });
        break;
      case 'bodyShape':
        setFilters({
          ...filters,
          bodyShapes: filters.bodyShapes.filter((s) => s !== value),
        });
        break;
      case 'price':
        setFilters({ ...filters, priceMin: 0, priceMax: 10000 });
        break;
    }
  };

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 'var(--space-6)' }}>
        Shop Collection
      </h1>

      {/* Result Counter */}
      <div className={styles.resultCounter}>
        <span>
          Showing <strong>{filtered.length}</strong> of <strong>{allProducts.length}</strong> items
        </span>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className={styles.activeFilters}>
          <span className={styles.filterLabel}>Active Filters:</span>

          {filters.gender !== 'all' && (
            <button
              className={styles.filterChip}
              onClick={() => removeFilter('gender')}
            >
              {filters.gender === 'men' ? 'Men' : 'Women'}
              <span className={styles.chipClose}>×</span>
            </button>
          )}

          {filters.categories.map((cat) => (
            <button
              key={cat}
              className={styles.filterChip}
              onClick={() => removeFilter('category', cat)}
            >
              {cat}
              <span className={styles.chipClose}>×</span>
            </button>
          ))}

          {filters.styleTags.map((style) => (
            <button
              key={style}
              className={styles.filterChip}
              onClick={() => removeFilter('style', style)}
            >
              {style.replace('-', ' ')}
              <span className={styles.chipClose}>×</span>
            </button>
          ))}

          {filters.sizes.map((size) => (
            <button
              key={size}
              className={styles.filterChip}
              onClick={() => removeFilter('size', size)}
            >
              Size: {size}
              <span className={styles.chipClose}>×</span>
            </button>
          ))}

          {filters.bodyShapes.map((shape) => (
            <button
              key={shape}
              className={styles.filterChip}
              onClick={() => removeFilter('bodyShape', shape)}
            >
              {shape}
              <span className={styles.chipClose}>×</span>
            </button>
          ))}

          {(filters.priceMin > 0 || filters.priceMax < 10000) && (
            <button
              className={styles.filterChip}
              onClick={() => removeFilter('price')}
            >
              Price: {filters.priceMin}–{filters.priceMax} EGP
              <span className={styles.chipClose}>×</span>
            </button>
          )}

          <button className={styles.clearAll} onClick={clearAllFilters}>
            Clear All
          </button>
        </div>
      )}

      {/* Shop Content */}
      <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
        <FilterSidebar
          gender={filters.gender}
          categories={filters.categories}
          styleTags={filters.styleTags}
          sizes={filters.sizes}
          bodyShapes={filters.bodyShapes}
          priceMin={filters.priceMin}
          priceMax={filters.priceMax}
          onGenderChange={(value) => setFilters({ ...filters, gender: value })}
          onCategoriesChange={(value) => setFilters({ ...filters, categories: value })}
          onStyleTagsChange={(value) => setFilters({ ...filters, styleTags: value })}
          onSizesChange={(value) => setFilters({ ...filters, sizes: value })}
          onBodyShapesChange={(value) => setFilters({ ...filters, bodyShapes: value })}
          onPriceChange={(min, max) =>
            setFilters({ ...filters, priceMin: min, priceMax: max })
          }
        />

        <div style={{ flex: '1', minWidth: '300px' }}>
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                </svg>
              </div>
              <h2>لا توجد منتجات مطابقة</h2>
              <h3>No matching products</h3>
              <p className={styles.emptyDescription}>
                جرّب تشيل بعض الفلاتر أو توسّع الميزانية.
                <br />
                Try removing some filters or increasing your budget.
              </p>
              <div className={styles.emptyActions}>
                <button onClick={clearAllFilters} className="btn btn-primary">
                  Reset Filters
                </button>
                {filters.gender !== 'all' && (
                  <Link
                    href="/shop"
                    onClick={clearAllFilters}
                    className="btn btn-ghost"
                  >
                    View All {filters.gender === 'men' ? 'Men' : 'Women'}
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <ProductGrid products={filtered} />
          )}
        </div>
      </div>
    </div>
  );
}
