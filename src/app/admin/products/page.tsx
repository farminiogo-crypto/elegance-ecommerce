'use client';

import { useAdminProducts } from '../../../context/AdminProductsContext';
import Link from 'next/link';
import styles from '../Admin.module.css';

export default function AdminProductsPage() {
    const { allProducts, deleteProduct, isLoading } = useAdminProducts();

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete "${name}"?`)) {
            await deleteProduct(id);
        }
    };

    if (isLoading) {
        return <div className={styles.loading}>Loading products...</div>;
    }

    return (
        <section className={styles.adminSection}>
            <nav className={styles.breadcrumbs}>
                <Link href="/admin">Dashboard</Link>
                <span> / </span>
                <span>Products</span>
            </nav>

            <div className={styles.header}>
                <h1 className="section-title">Manage Products</h1>
                <Link href="/admin/products/new" className={styles.saveButton}>
                    Add New Product
                </Link>
            </div>

            <div className={styles.card}>
                {allProducts.length === 0 ? (
                    <p className={styles.emptyState}>No products found.</p>
                ) : (
                    <div className={styles.productsTable}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Gender</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allProducts.map(product => (
                                    <tr key={product.id}>
                                        <td>
                                            <div className={styles.productName}>
                                                {product.isCustom && <span className={styles.customBadge}>New</span>}
                                                {product.name}
                                            </div>
                                        </td>
                                        <td>{product.gender}</td>
                                        <td>{typeof product.mainCategory === 'string' ? product.mainCategory : (product.mainCategory as any).name}</td>
                                        <td>{product.price} EGP</td>
                                        <td>
                                            <div className={styles.actionButtons}>
                                                <Link href={`/admin/products/${product.id}/edit`} className={styles.editButton}>
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(product.id, product.name)}
                                                    className={styles.deleteButton}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
