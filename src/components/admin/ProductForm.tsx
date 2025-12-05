'use client';

import { useState, useEffect, FormEvent } from 'react';
import type { Product, ProductInput, Gender, MainCategory, StyleTag, BodyShape, Fit, Size, Color } from '../../types/product';
import styles from '../../app/admin/Admin.module.css';

interface ProductFormProps {
    initialData?: Product;
    onSubmit: (data: ProductInput) => Promise<void>;
    isEditing?: boolean;
}

const STYLE_TAGS: StyleTag[] = [
    'classic-minimal',
    'business-formal',
    'smart-casual',
    'evening-classic',
    'casual-elegant',
];

const BODY_SHAPES: BodyShape[] = [
    'pear',
    'apple',
    'hourglass',
    'rectangle',
    'invertedTriangle',
    'plusSize',
    'petite',
    'tall',
];

const SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const FITS: Fit[] = ['slim', 'regular', 'relaxed', 'tailored', 'oversized'];

export default function ProductForm({ initialData, onSubmit, isEditing = false }: ProductFormProps) {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        gender: initialData?.gender || 'men' as Gender,
        mainCategory: (typeof initialData?.mainCategory === 'string' ? initialData.mainCategory : (initialData?.mainCategory as any)?.slug) || 'shirt',
        categoryId: '', // Store ID here
        collection: initialData?.collection || '',
        shortDescription: initialData?.shortDescription || '',
        longDescription: initialData?.longDescription || '',
        styleTags: initialData?.styleTags || [] as StyleTag[],
        recommendedFor: initialData?.recommendedFor || [] as BodyShape[],
        fit: initialData?.fit || 'regular' as Fit,
        sizes: initialData?.sizes || [] as Size[],
        colors: initialData?.colors || [] as string[],
        price: initialData?.price || 0,
        currency: initialData?.currency || 'EGP',
        imageUrl: initialData?.imageUrl || '',
        subCategory: initialData?.subCategory || '',
        descriptionEn: initialData?.descriptionEn || '',
        descriptionAr: initialData?.descriptionAr || '',
        seoTitle: initialData?.seoTitle || '',
        seoSlug: initialData?.seoSlug || '',
        aiNotes: initialData?.aiNotes || '',
        oneSize: initialData?.oneSize || false,
    });

    const [categories, setCategories] = useState<{ id: string, name: string, slug: string, genderScope: string }[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [isGeneratingAi, setIsGeneratingAi] = useState(false);

    useEffect(() => {
        // Fetch categories
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setCategories(data);

                    // If editing, try to find the matching category ID
                    if (initialData && initialData.mainCategory) {
                        const slug = typeof initialData.mainCategory === 'string' ? initialData.mainCategory : (initialData.mainCategory as any).slug;
                        const gender = initialData.gender;

                        // Find category by slug AND gender scope
                        const match = data.find(c =>
                            c.slug === slug && (c.genderScope === gender || c.genderScope === 'unisex')
                        );

                        if (match) {
                            setFormData(prev => ({ ...prev, categoryId: match.id }));
                        }
                    }
                }
            })
            .catch(err => console.error('Failed to fetch categories', err));
    }, [initialData]); // Add initialData dependency

    const handleFormChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleCategoryChange = (categoryId: string) => {
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            setFormData(prev => ({
                ...prev,
                categoryId: category.id,
                mainCategory: category.slug // Keep slug in sync for AI helper
            }));
        }
    };

    const handleCheckboxChange = (field: 'styleTags' | 'recommendedFor' | 'sizes', value: any) => {
        const current = (formData[field] || []) as any[];
        const newValue = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value];
        setFormData(prev => ({ ...prev, [field]: newValue }));
    };

    const handleColorChange = (colorString: string) => {
        const colors = colorString.split(',').map(c => c.trim()).filter(Boolean);
        setFormData(prev => ({ ...prev, colors }));
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const data = new FormData();
        data.append('image', file);

        try {
            const res = await fetch('/api/admin/upload-image', {
                method: 'POST',
                body: data,
            });
            const result = await res.json();
            if (result.success) {
                setFormData(prev => ({ ...prev, imageUrl: result.imageUrl }));
            } else {
                alert('Upload failed: ' + result.message);
            }
        } catch (err) {
            alert('Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    const handleAiGenerate = async (mode: 'all' | 'description-en' | 'description-ar' | 'tags' | 'seo') => {
        setIsGeneratingAi(true);
        try {
            const res = await fetch('/api/admin/ai-product-helper', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode,
                    product: {
                        name: formData.name,
                        gender: formData.gender,
                        mainCategory: formData.mainCategory,
                        styleTags: formData.styleTags,
                        colors: formData.colors,
                        priceEgp: formData.price,
                        descriptionEn: formData.descriptionEn,
                        descriptionAr: formData.descriptionAr,
                        collectionName: formData.collection,
                        categoryName: newCategoryName,
                    }
                }),
            });

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            setFormData(prev => ({
                ...prev,
                descriptionEn: data.descriptionEn || prev.descriptionEn,
                descriptionAr: data.descriptionAr || prev.descriptionAr,
                styleTags: data.styleTags || prev.styleTags,
                recommendedFor: data.recommendedFor || prev.recommendedFor,
                seoTitle: data.seoTitle || prev.seoTitle,
                seoSlug: data.seoSlug || prev.seoSlug,
                aiNotes: data.aiNotes || prev.aiNotes,
            }));

            alert('✨ AI Content Generated Successfully!');
        } catch (error: any) {
            console.error('AI Generation failed:', error);
            alert('AI Generation failed: ' + error.message);
        } finally {
            setIsGeneratingAi(false);
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Validation: One Size vs Sizes
        if (!formData.oneSize && formData.sizes.length === 0) {
            alert('Please select at least one size, or check "One Size Only".');
            return;
        }

        // Validation: Category
        if (!formData.categoryId && !newCategoryName) {
            alert('Please select a category or enter a new one.');
            return;
        }

        // Build payload - only include what the API needs
        const productData: ProductInput = {
            name: formData.name,
            slug: '', // Generated on server if empty
            gender: formData.gender,
            // Only include mainCategoryId if we have one, otherwise send mainCategory slug
            ...(formData.categoryId
                ? { mainCategoryId: formData.categoryId }
                : { mainCategory: formData.mainCategory as MainCategory }
            ),
            // Only include categoryName if we're creating a new category AND no categoryId selected
            ...(newCategoryName && !formData.categoryId
                ? { categoryName: newCategoryName }
                : {}
            ),
            subCategory: formData.subCategory,
            shortDescription: formData.shortDescription,
            longDescription: formData.longDescription,
            styleTags: formData.styleTags,
            recommendedFor: formData.recommendedFor,
            fit: formData.fit,
            sizes: formData.oneSize ? [] : formData.sizes, // Ensure sizes is empty array for oneSize
            colors: formData.colors as Color[],
            price: formData.price,
            currency: 'EGP',
            imageUrl: formData.imageUrl,
            isNew: false,
            isBestSeller: false,
            descriptionEn: formData.descriptionEn,
            descriptionAr: formData.descriptionAr,
            seoTitle: formData.seoTitle,
            seoSlug: formData.seoSlug,
            aiNotes: formData.aiNotes,
            oneSize: formData.oneSize,
        };

        await onSubmit(productData);
    };

    // Filter categories by gender
    const filteredCategories = categories.filter(c =>
        c.genderScope === formData.gender || c.genderScope === 'unisex'
    );

    return (
        <form onSubmit={handleSubmit} className={styles.productForm}>
            <div className={styles.formGroup}>
                <label>Product Name *</label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    required
                />
            </div>

            <div className={styles.formRow}>
                <div className={styles.formGroup}>
                    <label>Gender</label>
                    <select
                        value={formData.gender}
                        onChange={(e) => handleFormChange('gender', e.target.value as Gender)}
                    >
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label>Category</label>
                    <select
                        value={formData.categoryId}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                    >
                        <option value="">Select Category</option>
                        {filteredCategories.length > 0 ? (
                            filteredCategories.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name} ({cat.genderScope})
                                </option>
                            ))
                        ) : (
                            <option disabled>No categories found</option>
                        )}
                    </select>

                    {/* New Category Input */}
                    <div style={{ marginTop: '0.5rem' }}>
                        <input
                            type="text"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="Or create new category (e.g. Urban Streetwear)"
                            style={{ fontSize: '0.9rem', padding: '0.4rem' }}
                        />
                        <small style={{ display: 'block', color: '#666', marginTop: '0.2rem' }}>
                            If the category doesn&apos;t exist, type a new one here and it will be created automatically.
                        </small>
                    </div>
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>Collection (Optional)</label>
                <input
                    type="text"
                    value={formData.collection}
                    onChange={(e) => handleFormChange('collection', e.target.value)}
                    placeholder="e.g., Sportswear SS25"
                />
            </div>

            <div className={styles.formGroup}>
                <label>Image</label>
                <div className={styles.imageUploadSection}>
                    {formData.imageUrl && (
                        <div className={styles.imagePreview}>
                            <img src={formData.imageUrl} alt="Preview" />
                        </div>
                    )}
                    <div className={styles.uploadControls}>
                        <input
                            type="text"
                            value={formData.imageUrl}
                            onChange={(e) => handleFormChange('imageUrl', e.target.value)}
                            placeholder="Enter Image URL manually"
                            className={styles.urlInput}
                        />
                        <div className={styles.fileInputWrapper}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                disabled={isUploading}
                            />
                            {isUploading && <span>Uploading...</span>}
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>Price (EGP) *</label>
                <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleFormChange('price', parseFloat(e.target.value))}
                    required
                    min="0"
                    step="0.01"
                />
            </div>



            {/* AI Assistant Panel */}
            <div className={styles.aiPanel} style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #e9ecef' }}>
                <h3 style={{ marginTop: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    ✨ AI Content Assistant
                </h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        onClick={() => handleAiGenerate('description-en')}
                        disabled={isGeneratingAi}
                        className={styles.secondaryButton}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
                    >
                        Generate EN Desc
                    </button>
                    <button
                        type="button"
                        onClick={() => handleAiGenerate('description-ar')}
                        disabled={isGeneratingAi}
                        className={styles.secondaryButton}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
                    >
                        Generate AR Desc
                    </button>
                    <button
                        type="button"
                        onClick={() => handleAiGenerate('tags')}
                        disabled={isGeneratingAi}
                        className={styles.secondaryButton}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
                    >
                        Suggest Tags & Body
                    </button>
                    <button
                        type="button"
                        onClick={() => handleAiGenerate('seo')}
                        disabled={isGeneratingAi}
                        className={styles.secondaryButton}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
                    >
                        Generate SEO
                    </button>
                    <button
                        type="button"
                        onClick={() => handleAiGenerate('all')}
                        disabled={isGeneratingAi}
                        className={styles.primaryButton}
                        style={{ padding: '0.5rem 1rem', cursor: 'pointer', background: '#000', color: '#fff', border: 'none', borderRadius: '4px' }}
                    >
                        {isGeneratingAi ? 'Generating...' : '✨ Generate All'}
                    </button>
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>English Description (AI)</label>
                <textarea
                    value={formData.descriptionEn}
                    onChange={(e) => handleFormChange('descriptionEn', e.target.value)}
                    rows={3}
                    placeholder="Generated by AI..."
                />
            </div>

            <div className={styles.formGroup}>
                <label>Arabic Description (AI)</label>
                <textarea
                    value={formData.descriptionAr}
                    onChange={(e) => handleFormChange('descriptionAr', e.target.value)}
                    rows={3}
                    placeholder="Generated by AI..."
                    dir="rtl"
                />
            </div>

            <div className={styles.formRow}>
                <div className={styles.formGroup}>
                    <label>SEO Title</label>
                    <input
                        type="text"
                        value={formData.seoTitle}
                        onChange={(e) => handleFormChange('seoTitle', e.target.value)}
                    />
                </div>
                <div className={styles.formGroup}>
                    <label>SEO Slug</label>
                    <input
                        type="text"
                        value={formData.seoSlug}
                        onChange={(e) => handleFormChange('seoSlug', e.target.value)}
                    />
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>Short Description</label>
                <textarea
                    value={formData.shortDescription}
                    onChange={(e) => handleFormChange('shortDescription', e.target.value)}
                    rows={2}
                />
            </div>

            <div className={styles.formGroup}>
                <label>Style Tags</label>
                <div className={styles.checkboxGrid}>
                    {STYLE_TAGS.map(tag => (
                        <label key={tag} className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.styleTags?.includes(tag)}
                                onChange={() => handleCheckboxChange('styleTags', tag)}
                            />
                            {tag}
                        </label>
                    ))}
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>Recommended For (Body Shapes)</label>
                <div className={styles.checkboxGrid}>
                    {BODY_SHAPES.map(shape => (
                        <label key={shape} className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={formData.recommendedFor?.includes(shape)}
                                onChange={() => handleCheckboxChange('recommendedFor', shape)}
                            />
                            {shape}
                        </label>
                    ))}
                </div>
            </div>

            <div className={styles.formGroup}>
                <label>Fit</label>
                <select
                    value={formData.fit}
                    onChange={(e) => handleFormChange('fit', e.target.value as Fit)}
                >
                    {FITS.map(fit => (
                        <option key={fit} value={fit}>{fit}</option>
                    ))}
                </select>
            </div>

            <div className={styles.formGroup}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label>Available Sizes</label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                        <input
                            type="checkbox"
                            checked={formData.oneSize}
                            onChange={(e) => {
                                const isOneSize = e.target.checked;
                                setFormData(prev => ({
                                    ...prev,
                                    oneSize: isOneSize,
                                    sizes: isOneSize ? [] : prev.sizes // Clear sizes if One Size is checked
                                }));
                            }}
                        />
                        One Size Only
                    </label>
                </div>

                {!formData.oneSize && (
                    <div className={styles.checkboxGrid}>
                        {SIZES.map(size => (
                            <label key={size} className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    checked={formData.sizes?.includes(size)}
                                    onChange={() => handleCheckboxChange('sizes', size)}
                                />
                                {size}
                            </label>
                        ))}
                    </div>
                )}
                {formData.oneSize && (
                    <div style={{ color: '#666', fontStyle: 'italic', fontSize: '0.9rem' }}>
                        Product is set to &quot;One Size&quot;. No specific size selection required.
                    </div>
                )}
            </div>

            <div className={styles.formGroup}>
                <label>Colors (comma-separated)</label>
                <input
                    type="text"
                    value={formData.colors?.join(', ')}
                    onChange={(e) => handleColorChange(e.target.value)}
                    placeholder="e.g., black, white, navy"
                />
            </div>

            <div className={styles.formActions}>
                <button type="submit" className={styles.saveButton}>
                    {isEditing ? 'Update Product' : 'Save Product'}
                </button>
            </div>
        </form >
    );
}
