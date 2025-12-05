'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Product } from '../types/product';

interface WishlistContextType {
    wishlistIds: string[];
    addToWishlist: (productId: string) => void;
    removeFromWishlist: (productId: string) => void;
    isInWishlist: (productId: string) => boolean;
    toggleWishlist: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = 'elegance-wishlist';

export function WishlistProvider({ children }: { children: ReactNode }) {
    const [wishlistIds, setWishlistIds] = useState<string[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load wishlist from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
            if (stored) {
                setWishlistIds(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load wishlist from localStorage:', error);
        }
        setIsLoaded(true);
    }, []);

    // Save wishlist to localStorage whenever it changes
    useEffect(() => {
        if (isLoaded) {
            try {
                localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
            } catch (error) {
                console.error('Failed to save wishlist to localStorage:', error);
            }
        }
    }, [wishlistIds, isLoaded]);

    const addToWishlist = (productId: string) => {
        setWishlistIds((current) => {
            if (current.includes(productId)) return current;
            return [...current, productId];
        });
    };

    const removeFromWishlist = (productId: string) => {
        setWishlistIds((current) => current.filter((id) => id !== productId));
    };

    const isInWishlist = (productId: string) => {
        return wishlistIds.includes(productId);
    };

    const toggleWishlist = (productId: string) => {
        if (isInWishlist(productId)) {
            removeFromWishlist(productId);
        } else {
            addToWishlist(productId);
        }
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlistIds,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
                toggleWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);
    if (context === undefined) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
}
