'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../Admin.module.css';

interface Category {
    id: string;
    name: string;
    slug: string;
    genderScope: string;
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        genderScope: 'unisex',
    });

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories');
            const data = await res.json();
            if (Array.isArray(data)) {
                setCategories(data);
            }
        } catch (error) {
            console.error('Failed to fetch categories', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const handleEdit = (category: Category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            slug: category.slug,
            genderScope: category.genderScope,
        });
    };

    const handleCancelEdit = () => {
        setEditingCategory(null);
        setFormData({ name: '', slug: '', genderScope: 'unisex' });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchCategories();
                alert('Category deleted successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete category');
            }
        } catch (error) {
            alert('Error deleting category');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = editingCategory
                ? `/api/categories/${editingCategory.id}`
                : '/api/categories';

            const method = editingCategory ? 'PATCH' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setFormData({ name: '', slug: '', genderScope: 'unisex' });
                setEditingCategory(null);
                fetchCategories();
                alert(editingCategory ? 'Category updated successfully' : 'Category added successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save category');
            }
        } catch (error) {
            alert('Error saving category');
        }
    };

    return (
        <section className={styles.adminSection}>
            <nav className={styles.breadcrumbs}>
                <Link href="/admin">Dashboard</Link>
                <span> / </span>
                <span>Categories</span>
            </nav>

            <div className={styles.header}>
                <h1 className="section-title">Manage Categories</h1>
            </div>

            <div className={styles.dashboardGrid}>
                {/* Add/Edit Category Form */}
                <div className={styles.formSection}>
                    <div className={styles.card}>
                        <h2>{editingCategory ? 'Edit Category' : 'Add New Category'}</h2>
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
                                <label>Gender Scope</label>
                                <select
                                    value={formData.genderScope}
                                    onChange={(e) => setFormData({ ...formData, genderScope: e.target.value })}
                                >
                                    <option value="men">Men</option>
                                    <option value="women">Women</option>
                                    <option value="unisex">Unisex</option>
                                </select>
                            </div>
                            <div className={styles.formActions}>
                                <button type="submit" className={styles.saveButton}>
                                    {editingCategory ? 'Update Category' : 'Add Category'}
                                </button>
                                {editingCategory && (
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        className={styles.secondaryButton}
                                        style={{ marginLeft: '1rem' }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                {/* Categories List */}
                <div className={styles.productsSection}>
                    <div className={styles.card}>
                        <h2>Existing Categories</h2>
                        {loading ? (
                            <p>Loading...</p>
                        ) : (
                            <div className={styles.productsTable}>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Slug</th>
                                            <th>Scope</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.map(cat => (
                                            <tr key={cat.id}>
                                                <td>{cat.name}</td>
                                                <td>{cat.slug}</td>
                                                <td>{cat.genderScope}</td>
                                                <td>
                                                    <button
                                                        onClick={() => handleEdit(cat)}
                                                        className={styles.iconButton}
                                                        title="Edit"
                                                        style={{ marginRight: '0.5rem' }}
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cat.id)}
                                                        className={styles.iconButton}
                                                        title="Delete"
                                                    >
                                                        🗑️
                                                    </button>
                                                </td>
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
