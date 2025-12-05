'use client';

import { useAdminProducts } from '../../../../context/AdminProductsContext';
import ProductForm from '../../../../components/admin/ProductForm';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../Admin.module.css';

export default function NewProductPage() {
    const { addProduct } = useAdminProducts();
    const router = useRouter();

    const handleSubmit = async (data: any) => {
        try {
            await addProduct(data);
            alert('Product created successfully!');
            router.push('/admin/products');
        } catch (error) {
            alert('Failed to create product');
        }
    };

    return (
        <section className={styles.adminSection}>
            <nav className={styles.breadcrumbs}>
                <Link href="/admin">Dashboard</Link>
                <span> / </span>
                <Link href="/admin/products">Products</Link>
                <span> / </span>
                <span>New</span>
            </nav>

            <div className={styles.header}>
                <h1 className="section-title">Add New Product</h1>
            </div>

            <div className={styles.card}>
                <ProductForm onSubmit={handleSubmit} />
            </div>
        </section>
    );
}
