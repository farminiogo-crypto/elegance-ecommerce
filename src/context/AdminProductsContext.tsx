'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Product } from '../types/product';

export interface ProductInput extends Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'mainCategory' | 'collection' | 'brand' | 'wishlistItems'> {
    mainCategory: string; // slug
    collectionId?: string;
    isNew?: boolean;
    isBestSeller?: boolean;
}

interface AdminProductsContextValue {
    allProducts: Product[];
    isLoading: boolean;
    error: string | null;
    refreshProducts: () => Promise<void>;
    addProduct: (product: ProductInput) => Promise<void>;
    updateProduct: (id: string, updates: Partial<ProductInput>) => Promise<void>;
    deleteProduct: (id: string) => Promise<void>;
}

const AdminProductsContext = createContext<AdminProductsContextValue | undefined>(undefined);

export function AdminProductsProvider({ children }: { children: ReactNode }) {
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/products');
            if (!res.ok) throw new Error('Failed to fetch products');
            const data = await res.json();
            setAllProducts(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load products');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const addProduct = async (productInput: ProductInput) => {
        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productInput),
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Failed to add product' }));
                throw new Error(errorData.error || 'Failed to add product');
            }
            await fetchProducts(); // Refresh list
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const updateProduct = async (id: string, updates: Partial<ProductInput>) => {
        try {
            const res = await fetch(`/api/products/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Failed to update product' }));
                throw new Error(errorData.error || 'Failed to update product');
            }
            await fetchProducts(); // Refresh list
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const deleteProduct = async (id: string) => {
        try {
            const res = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Failed to delete product');
            await fetchProducts(); // Refresh list
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const value: AdminProductsContextValue = {
        allProducts,
        isLoading,
        error,
        refreshProducts: fetchProducts,
        addProduct,
        updateProduct,
        deleteProduct,
    };

    return (
        <AdminProductsContext.Provider value={value}>
            {children}
        </AdminProductsContext.Provider>
    );
}

export function useAdminProducts() {
    const context = useContext(AdminProductsContext);
    if (context === undefined) {
        throw new Error('useAdminProducts must be used within an AdminProductsProvider');
    }
    return context;
}
