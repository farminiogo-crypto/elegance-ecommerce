'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useAdminProducts } from '../../context/AdminProductsContext';
import { getRecommendationsByPreferences } from '../../features/fitAssistant/recommendationEngine';
import type { UserPreferences } from '../../types/assistant';
import type { Gender, BodyShape, StyleTag, Size, Product } from '../../types/product';
import ProductGrid from '../product/ProductGrid';
import styles from './FitAssistantWizard.module.css';

export default function FitAssistantWizard() {
  // Get all products (base + admin) from context
  const { allProducts: products } = useAdminProducts();

  const BODY_SHAPE_TIPS = {
    pear: {
      ar: 'أكتاف أضيق من الأرداف',
      en: 'Focus on highlighting the upper body',
    },
    apple: {
      ar: 'امتلاء في منطقة البطن',
      en: 'Use soft fabrics and V-necks',
    },
    hourglass: {
      ar: 'منحنيات متوازنة',
      en: 'Fitted styles work best',
    },
    rectangle: {
      ar: 'جسم مستقيم',
      en: 'Add curves with belts and layers',
    },
    invertedTriangle: {
      ar: 'أكتاف عريضة',
      en: 'Balance with A-line bottoms',
    },
    plusSize: {
      ar: 'مقاسات كبيرة',
      en: 'Embrace your curves',
    },
    petite: {
      ar: 'قصيرة القامة',
      en: 'Vertical lines elongate',
    },
    tall: {
      ar: 'طويلة القامة',
      en: 'Horizontal patterns work well',
    },
  };

  const [gender, setGender] = useState<Gender>('women');
  const [bodyShape, setBodyShape] = useState<BodyShape | ''>('');
  const [style, setStyle] = useState<StyleTag | ''>('');
  const [size, setSize] = useState<Size | ''>('');
  const [budgetMin, setBudgetMin] = useState<string>('');
  const [budgetMax, setBudgetMax] = useState<string>('');
  const [results, setResults] = useState<Product[] | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [stylistNotes, setStylistNotes] = useState<string | null>(null);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const prefs: UserPreferences = {
      gender,
      bodyShape: bodyShape || undefined,
      stylePreference: style ? [style] : undefined,
      size: size || undefined,
      budgetRange:
        budgetMin || budgetMax
          ? {
            min: budgetMin ? Number(budgetMin) : undefined,
            max: budgetMax ? Number(budgetMax) : undefined,
            currency: 'EGP',
          }
          : undefined,
    };

    const recs = getRecommendationsByPreferences(prefs, products, 6);
    setResults(recs);
    setHasSubmitted(true);

    // Call AI Stylist
    setLoadingNotes(true);
    setStylistNotes(null);

    try {
      const message = `
        I am looking for recommendations.
        Gender: ${gender}
        Body Shape: ${bodyShape || 'Not specified'}
        Style: ${style || 'Not specified'}
        Size: ${size || 'Not specified'}
        Budget: ${budgetMin || 0} - ${budgetMax || 'Open'} EGP
      `;

      const productsSnapshot = recs.map(p => ({
        name: p.name,
        price: p.price,
        mainCategory: p.mainCategory,
        styleTags: p.styleTags
      }));

      const res = await fetch('/api/ai-stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          language: 'ar', // Default to Arabic for Egyptian audience
          productsSnapshot
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setStylistNotes(data.reply);
      }
    } catch (error) {
      console.error('Failed to get stylist notes', error);
    } finally {
      setLoadingNotes(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* ... form ... */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* ... existing form fields ... */}
        <div className={styles.row}>
          <label>
            Gender
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
            >
              <option value="women">Women</option>
              <option value="men">Men</option>
            </select>
          </label>

          <label>
            Body Shape
            <select
              value={bodyShape}
              onChange={(e) => setBodyShape(e.target.value as BodyShape | '')}
            >
              <option value="">Any</option>
              <option value="pear">Pear</option>
              <option value="apple">Apple</option>
              <option value="hourglass">Hourglass</option>
              <option value="rectangle">Rectangle</option>
              <option value="invertedTriangle">Inverted Triangle</option>
              <option value="plusSize">Plus Size</option>
              <option value="petite">Petite</option>
              <option value="tall">Tall</option>
            </select>
          </label>
        </div>

        <div className={styles.row}>
          <label>
            Style
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as StyleTag | '')}
            >
              <option value="">Any</option>
              <option value="classic-minimal">Classic Minimal</option>
              <option value="business-formal">Business Formal</option>
              <option value="smart-casual">Smart Casual</option>
              <option value="evening-classic">Evening Classic</option>
              <option value="casual-elegant">Casual Elegant</option>
            </select>
          </label>

          <label>
            Size
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as Size | '')}
            >
              <option value="">Any</option>
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </label>
        </div>

        <div className={styles.row}>
          <label>
            Budget min (EGP)
            <input
              type="number"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              placeholder="e.g. 300"
            />
          </label>
          <label>
            Budget max (EGP)
            <input
              type="number"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              placeholder="e.g. 600"
            />
          </label>
        </div>

        <button type="submit" className={styles.button}>
          Get recommendations
        </button>

        {/* Body Shape Guide */}
        <div className={styles.shapeGuide}>
          <h4 className={styles.guideTitle}>Body Shapes Guide / دليل أشكال الجسم</h4>
          <div className={styles.shapeGrid}>
            {Object.entries(BODY_SHAPE_TIPS).map(([shape, tips]) => (
              <div key={shape} className={styles.shapeTip}>
                <strong>{shape.charAt(0).toUpperCase() + shape.slice(1)}</strong>
                <div className={styles.tipText}>{tips.ar}</div>
                <div className={styles.tipText}>{tips.en}</div>
              </div>
            ))}
          </div>
        </div>
      </form>

      <div className={styles.results}>
        {!hasSubmitted ? (
          <div className={styles.initialState}>
            <h2>ابدأ باختيار تفضيلاتك</h2>
            <h3>Start by choosing your preferences</h3>
            <p className={styles.initialDescription}>
              اختار النوع، شكل الجسم، الستايل، المقاس والميزانية،
              <br />
              وبعدها اضغط Get recommendations
              <br />
              <br />
              Select gender, body shape, style, size, and budget,
              <br />
              then click Get recommendations to see personalized results.
            </p>
          </div>
        ) : results && results.length > 0 ? (
          <>
            <div className={styles.resultsHeader}>
              <h2>Recommended for you</h2>
              <p className={styles.resultsMeta}>
                Found <strong>{results.length}</strong> results
                {gender && (
                  <>
                    {' '}
                    for <strong>{gender === 'men' ? 'Men' : 'Women'}</strong>
                  </>
                )}
              </p>

              {/* Stylist Notes Box */}
              {(loadingNotes || stylistNotes) && (
                <div className={styles.stylistNotesBox} style={{
                  background: 'var(--color-surface-alt)',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  margin: '1.5rem 0',
                  border: '1px solid var(--color-accent)',
                  position: 'relative'
                }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-accent)' }}>✨ Stylist Notes / ملاحظات الستايلست</h4>
                  {loadingNotes ? (
                    <p style={{ opacity: 0.7 }}>Writing styling tips for you...</p>
                  ) : (
                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{stylistNotes}</p>
                  )}
                </div>
              )}

              {results.length <= 2 && (
                <p className={styles.limitedHint}>
                  حاليًا النتائج قليلة حسب الفلتر، ممكن توسّع الميزانية أو تغيّر الستايل.
                  <br />
                  Results are limited. Try adjusting your budget or style preferences.
                </p>
              )}
            </div>
            <ProductGrid products={results} />
          </>
        ) : (
          <div className={styles.emptyResults}>
            <div className={styles.emptyIcon}>
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3>لا توجد توصيات مطابقة حاليًا</h3>
            <h4>No matching recommendations at the moment</h4>
            <p className={styles.emptyDescription}>
              جرّب تغيير التفضيلات أو توسيع الميزانية
              <br />
              Try adjusting your preferences or increasing your budget
            </p>
            <Link
              href={`/shop?gender=${gender}`}
              className="btn btn-primary"
              style={{ marginTop: 'var(--space-6)' }}
            >
              View all {gender === 'men' ? 'men' : 'women'} products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
