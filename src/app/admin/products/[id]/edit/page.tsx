'use client';

import { useState, useEffect } from 'react';
import { useAdminProducts } from '../../../../../context/AdminProductsContext';
import ProductForm from '../../../../../components/admin/ProductForm';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../../Admin.module.css';
import { Product } from '../../../../../types/product';

export default function EditProductPage({ params }: { params: { id: string } }) {
    const { updateProduct, allProducts } = useAdminProducts();
    const router = useRouter();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Try to find in context first
        const found = allProducts.find(p => p.id === params.id);
        if (found) {
            setProduct(found);
            setLoading(false);
        } else {
            // Fetch if not found (e.g. direct link refresh)
            fetch(`/api/products/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    setProduct(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [params.id, allProducts]);

    const handleSubmit = async (data: any) => {
        try {
            await updateProduct(params.id, data);
            alert('Product updated successfully!');
            router.push('/admin/products');
        } catch (error) {
            alert('Failed to update product');
        }
    };

    if (loading) return <div className={styles.loading}>Loading...</div>;
    if (!product) return <div className={styles.error}>Product not found</div>;

    return (
        <section className={styles.adminSection}>
            <nav className={styles.breadcrumbs}>
                <Link href="/admin">Dashboard</Link>
                <span> / </span>
                <Link href="/admin/products">Products</Link>
                <span> / </span>
                <span>Edit</span>
            </nav>

            <div className={styles.header}>
                <h1 className="section-title">Edit Product</h1>
            </div>

            <div className={styles.card}>
                <ProductForm
                    initialData={product}
                    onSubmit={handleSubmit}
                    isEditing={true}
                />
            </div>
        </section>
    );
}
