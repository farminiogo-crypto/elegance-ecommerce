// src/data/adminProductsStorage.ts
// localStorage helper functions for admin-created products

import { Product } from '@/types/product';

export const ADMIN_PRODUCTS_KEY = 'elegance-admin-products';

/**
 * Load admin-created products from localStorage
 * @returns Array of admin products (empty if none exist)
 */
export function loadAdminProducts(): Product[] {
    if (typeof window === 'undefined') {
        return []; // SSR safety
    }

    try {
        const stored = localStorage.getItem(ADMIN_PRODUCTS_KEY);
        if (!stored) {
            return [];
        }

        const parsed = JSON.parse(stored);

        // Validate that it's an array
        if (!Array.isArray(parsed)) {
            console.warn('Invalid admin products data in localStorage');
            return [];
        }

        // Basic validation - ensure each item has required fields
        const validated = parsed.filter((item: any) => {
            return (
                item &&
                typeof item === 'object' &&
                typeof item.id === 'string' &&
                typeof item.name === 'string' &&
                typeof item.price === 'number'
            );
        });

        return validated as Product[];
    } catch (error) {
        console.error('Failed to load admin products from localStorage:', error);
        return [];
    }
}

/**
 * Save admin products to localStorage
 * @param products Array of products to save
 */
export function saveAdminProducts(products: Product[]): void {
    if (typeof window === 'undefined') {
        return; // SSR safety
    }

    try {
        const serialized = JSON.stringify(products);
        localStorage.setItem(ADMIN_PRODUCTS_KEY, serialized);
    } catch (error) {
        console.error('Failed to save admin products to localStorage:', error);
        // Could exceed quota or other storage issues
    }
}

/**
 * Clear all admin products from localStorage
 */
export function clearAdminProducts(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        localStorage.removeItem(ADMIN_PRODUCTS_KEY);
    } catch (error) {
        console.error('Failed to clear admin products:', error);
    }
}
