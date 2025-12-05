'use client';

import { useWishlist } from '../../context/WishlistContext';
import { products } from '../../data/products';
import ProductGrid from '../../components/product/ProductGrid';
import Link from 'next/link';
import styles from './Wishlist.module.css';

export default function WishlistPage() {
    const { wishlistIds } = useWishlist();

    const wishlistProducts = products
        .filter((p) => wishlistIds.includes(p.id))
        .map(p => ({
            ...p,
            slug: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${p.id}`
        }));

    if (wishlistProducts.length === 0) {
        return (
            <div className={styles.emptyWishlist}>
                <div className={styles.emptyContent}>
                    <svg
                        width="80"
                        height="80"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.emptyIcon}
                    >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <h1>Your Wishlist is Empty</h1>
                    <p>Start adding timeless pieces you love to your wishlist.</p>
                    <Link href="/shop" className="btn btn-primary">
                        Explore Collection
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className="section-title">My Wishlist</h1>
                <p className={styles.subtitle}>
                    {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'} saved
                </p>
            </div>

            <ProductGrid products={wishlistProducts} />
        </div>
    );
}
