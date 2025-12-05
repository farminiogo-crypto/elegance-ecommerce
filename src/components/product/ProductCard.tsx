'use client';

import Link from 'next/link';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/product';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }: { product: Product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const inWishlist = isInWishlist(product.id);

  // Generate meaningful alt text
  const altText = `${product.gender === 'men' ? "Men's" : "Women's"} ${product.fit} ${product.name.toLowerCase()}`;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <Link href={`/shop/${product.slug}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        <img src={product.imageUrl} alt={altText} className={styles.image} />
        <div className={styles.imageOverlay} />
        <button
          onClick={handleWishlistClick}
          className={styles.wishlistButton}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={inWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>
      <div className={styles.content}>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.shortDescription}>{product.shortDescription}</p>
        <div className={styles.meta}>
          <span className={styles.price}>
            {product.price} {product.currency}
          </span>
          <span className={styles.styleTag}>
            {product.oneSize ? 'One Size' : product.styleTags[0]?.replace('-', ' ')}
          </span>
        </div>
      </div>
    </Link>
  );
}
