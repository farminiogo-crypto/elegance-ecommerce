import Link from 'next/link';
import { products } from '../data/products';
import ProductGrid from '../components/product/ProductGrid';
import styles from './Home.module.css';

export default function HomePage() {
  const featured = products.slice(0, 8).map(p => ({
    ...p,
    slug: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${p.id}`
  }));

  return (
    <>
      {/* Hero Section with Background Image */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>ÉLÉGANCE</h1>
            <p className={styles.heroSubtitle}>
              Timeless classic pieces for everyday elegance. Discover our curated
              collection of sophisticated fashion for the modern wardrobe.
            </p>
            <Link href="/shop" className="btn btn-primary">
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className={styles.featuredSection}>
        <h2 className="section-title">Featured Pieces</h2>
        <ProductGrid products={featured} />
      </section>
    </>
  );
}
