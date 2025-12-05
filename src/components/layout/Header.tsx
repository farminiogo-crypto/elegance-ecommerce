'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import { useUser } from '../../context/UserContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import styles from './Header.module.css';

export default function Header() {
  const router = useRouter();
  const { totalItems } = useCart();
  const { user, isLoggedIn, logout } = useUser();
  const { wishlistIds } = useWishlist();
  const { theme, toggleTheme } = useTheme();

  const firstName = user?.name.split(' ')[0] || '';
  const isDark = theme === 'dark';

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        ÉLÉGANCE
      </Link>
      <nav className={styles.nav}>
        <Link href="/">Home</Link>
        <Link href="/shop">Shop</Link>
        <Link href="/fit-assistant">Fit Assistant</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>

        <div className={styles.userSection}>
          {isLoggedIn ? (
            <div className={styles.userArea}>
              <span className={styles.greeting}>Hello, {firstName}</span>
              <Link href="/account" className={styles.accountLink}>
                My account
              </Link>
              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className={styles.loginLink}>Login</Link>
          )}

          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          <Link href="/wishlist" className={styles.iconLink} aria-label="Wishlist">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistIds.length > 0 && (
              <span className={styles.badge}>{wishlistIds.length}</span>
            )}
          </Link>

          <Link href="/cart" className={styles.iconLink} aria-label="Cart">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span className={styles.badge}>{totalItems}</span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
}
