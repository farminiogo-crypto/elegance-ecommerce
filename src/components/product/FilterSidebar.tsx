'use client';

import type { Gender, StyleTag, Size, BodyShape, MainCategory } from '../../types/product';
import styles from './FilterSidebar.module.css';

interface Props {
  gender: Gender | 'all';
  categories: MainCategory[];
  styleTags: StyleTag[];
  sizes: Size[];
  bodyShapes: BodyShape[];
  priceMin: number;
  priceMax: number;
  onGenderChange: (value: Gender | 'all') => void;
  onCategoriesChange: (value: MainCategory[]) => void;
  onStyleTagsChange: (value: StyleTag[]) => void;
  onSizesChange: (value: Size[]) => void;
  onBodyShapesChange: (value: BodyShape[]) => void;
  onPriceChange: (min: number, max: number) => void;
}

const ALL_CATEGORIES: MainCategory[] = [
  'shirt',
  'trousers',
  'jeans',
  'blazer',
  'knitwear',
  'outerwear',
  'dress',
  'skirt',
  'blouse',
];

const ALL_STYLES: StyleTag[] = [
  'classic-minimal',
  'business-formal',
  'smart-casual',
  'evening-classic',
  'casual-elegant',
];

const ALL_SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const ALL_BODY_SHAPES: BodyShape[] = [
  'pear',
  'apple',
  'hourglass',
  'rectangle',
  'invertedTriangle',
  'plusSize',
  'petite',
  'tall',
];

const CATEGORY_LABELS: Record<MainCategory, string> = {
  shirt: 'Shirts',
  trousers: 'Trousers',
  jeans: 'Jeans',
  blazer: 'Blazers',
  knitwear: 'Knitwear',
  outerwear: 'Outerwear',
  dress: 'Dresses',
  skirt: 'Skirts',
  blouse: 'Blouses',
  accessories: 'Accessories',
  sportswear: 'Sportswear',
};

const STYLE_LABELS: Record<StyleTag, string> = {
  'classic-minimal': 'Classic',
  'business-formal': 'Formal',
  'smart-casual': 'Smart Casual',
  'evening-classic': 'Evening',
  'casual-elegant': 'Casual',
};

const BODY_SHAPE_LABELS: Record<BodyShape, string> = {
  pear: 'Pear',
  apple: 'Apple',
  hourglass: 'Hourglass',
  rectangle: 'Rectangle',
  invertedTriangle: 'Triangle',
  plusSize: 'Plus Size',
  petite: 'Petite',
  tall: 'Tall',
};

export default function FilterSidebar({
  gender,
  categories,
  styleTags,
  sizes,
  bodyShapes,
  priceMin,
  priceMax,
  onGenderChange,
  onCategoriesChange,
  onStyleTagsChange,
  onSizesChange,
  onBodyShapesChange,
  onPriceChange,
}: Props) {
  const toggleCategory = (cat: MainCategory) => {
    if (categories.includes(cat)) {
      onCategoriesChange(categories.filter((c) => c !== cat));
    } else {
      onCategoriesChange([...categories, cat]);
    }
  };

  const toggleStyle = (style: StyleTag) => {
    if (styleTags.includes(style)) {
      onStyleTagsChange(styleTags.filter((s) => s !== style));
    } else {
      onStyleTagsChange([...styleTags, style]);
    }
  };

  const toggleSize = (size: Size) => {
    if (sizes.includes(size)) {
      onSizesChange(sizes.filter((s) => s !== size));
    } else {
      onSizesChange([...sizes, size]);
    }
  };

  const toggleBodyShape = (shape: BodyShape) => {
    if (bodyShapes.includes(shape)) {
      onBodyShapesChange(bodyShapes.filter((s) => s !== shape));
    } else {
      onBodyShapesChange([...bodyShapes, shape]);
    }
  };

  // Filter categories based on gender
  const relevantCategories = ALL_CATEGORIES.filter((cat) => {
    if (gender === 'all') return true;
    if (gender === 'men') {
      return !['dress', 'skirt', 'blouse'].includes(cat);
    }
    // women
    return true; // women can have all categories
  });

  return (
    <aside className={styles.sidebar}>
      <h3 className={styles.title}>Filters</h3>

      {/* Gender */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Gender</h4>
        <div className={styles.genderButtons}>
          <button
            type="button"
            className={`${styles.genderBtn} ${gender === 'all' ? styles.active : ''}`}
            onClick={() => onGenderChange('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`${styles.genderBtn} ${gender === 'women' ? styles.active : ''}`}
            onClick={() => onGenderChange('women')}
          >
            Women
          </button>
          <button
            type="button"
            className={`${styles.genderBtn} ${gender === 'men' ? styles.active : ''}`}
            onClick={() => onGenderChange('men')}
          >
            Men
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Category</h4>
        <div className={styles.checkboxGroup}>
          {relevantCategories.map((cat) => (
            <label key={cat} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={categories.includes(cat)}
                onChange={() => toggleCategory(cat)}
              />
              <span>{CATEGORY_LABELS[cat]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Styles */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Style</h4>
        <div className={styles.pillGroup}>
          {ALL_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              className={`${styles.pill} ${styleTags.includes(style) ? styles.activePill : ''}`}
              onClick={() => toggleStyle(style)}
            >
              {STYLE_LABELS[style]}
            </button>
          ))}
        </div>
      </div>

      {/* Sizes */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Size</h4>
        <div className={styles.pillGroup}>
          {ALL_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              className={`${styles.pill} ${sizes.includes(size) ? styles.activePill : ''}`}
              onClick={() => toggleSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Body Shape */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Body Shape</h4>
        <div className={styles.checkboxGroup}>
          {ALL_BODY_SHAPES.map((shape) => (
            <label key={shape} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={bodyShapes.includes(shape)}
                onChange={() => toggleBodyShape(shape)}
              />
              <span>{BODY_SHAPE_LABELS[shape]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Price Range (EGP)</h4>
        <div className={styles.priceInputs}>
          <input
            type="number"
            placeholder="Min"
            value={priceMin || ''}
            onChange={(e) => onPriceChange(Number(e.target.value) || 0, priceMax)}
            className={styles.priceInput}
            min="0"
          />
          <span className={styles.priceSeparator}>–</span>
          <input
            type="number"
            placeholder="Max"
            value={priceMax || ''}
            onChange={(e) => onPriceChange(priceMin, Number(e.target.value) || 10000)}
            className={styles.priceInput}
            min="0"
          />
        </div>
      </div>
    </aside>
  );
}
