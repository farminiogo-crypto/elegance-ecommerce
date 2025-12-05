'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../Admin.module.css';

interface Collection {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    _count?: { products: number };
}

export default function CollectionsPage() {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        imageUrl: '',
        isActive: true,
    });

    const fetchCollections = async () => {
        try {
            const res = await fetch('/api/collections');
            const data = await res.json();
            if (Array.isArray(data)) {
                setCollections(data);
            }
        } catch (error) {
            console.error('Failed to fetch collections', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCollections();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/collections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setFormData({ name: '', slug: '', description: '', imageUrl: '', isActive: true });
                fetchCollections();
                alert('Collection added successfully');
            } else {
                alert('Failed to add collection');
            }
        } catch (error) {
            alert('Error adding collection');
        }
    };

    return (
        <section className={styles.adminSection}>
            <nav className={styles.breadcrumbs}>
                <Link href="/admin">Dashboard</Link>
                <span> / </span>
                <span>Collections</span>
            </nav>

            <div className={styles.header}>
                <h1 className="section-title">Manage Collections</h1>
            </div>

            <div className={styles.dashboardGrid}>
                {/* Add Collection Form */}
                <div className={styles.formSection}>
                    <div className={styles.card}>
                        <h2>Add New Collection</h2>
                        <form onSubmit={handleSubmit} className={styles.productForm}>
                            <div className={styles.formGroup}>
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Slug</label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={2}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Image URL</label>
                                <input
                                    type="text"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                    Active
                                </label>
                            </div>
                            <button type="submit" className={styles.saveButton}>Add Collection</button>
                        </form>
                    </div>
                </div>

                {/* Collections List */}
                <div className={styles.productsSection}>
                    <div className={styles.card}>
                        <h2>Existing Collections</h2>
                        {loading ? (
                            <p>Loading...</p>
                        ) : (
                            <div className={styles.productsTable}>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Slug</th>
                                            <th>Products</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {collections.map(col => (
                                            <tr key={col.id}>
                                                <td>{col.name}</td>
                                                <td>{col.slug}</td>
                                                <td>{col._count?.products || 0}</td>
                                                <td>{col.isActive ? 'Active' : 'Inactive'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
