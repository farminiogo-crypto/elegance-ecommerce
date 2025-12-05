'use client';

import Link from 'next/link';
import styles from './Admin.module.css';

export default function AdminDashboard() {
    return (
        <section className={styles.adminSection}>
            <div className={styles.header}>
                <h1 className="section-title">Admin Dashboard</h1>
                <Link href="/api/auth/logout" className={styles.logoutButton}>Logout</Link>
            </div>

            <div className={styles.dashboardGrid}>
                <Link href="/admin/products" className={styles.dashboardCard}>
                    <h2>Manage Products</h2>
                    <p>View, add, edit, and delete products.</p>
                </Link>

                <Link href="/admin/categories" className={styles.dashboardCard}>
                    <h2>Manage Categories</h2>
                    <p>Create and manage product categories.</p>
                </Link>

                <Link href="/admin/collections" className={styles.dashboardCard}>
                    <h2>Manage Collections</h2>
                    <p>Organize products into seasonal collections.</p>
                </Link>
            </div>
        </section>
    );
}
