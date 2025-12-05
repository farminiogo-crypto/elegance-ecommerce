'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Product, Size } from '../types/product';

export interface CartItem {
    id: string;
    product: Product;
    size?: Size;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addToCart: (product: Product, options?: { size?: Size; quantity?: number }) => void;
    removeFromCart: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'elegance-cart';

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load cart from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(CART_STORAGE_KEY);
            if (stored) {
                setItems(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load cart from localStorage:', error);
        }
        setIsLoaded(true);
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (isLoaded) {
            try {
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
            } catch (error) {
                console.error('Failed to save cart to localStorage:', error);
            }
        }
    }, [items, isLoaded]);

    const addToCart = (product: Product, options?: { size?: Size; quantity?: number }) => {
        const quantity = options?.quantity || 1;
        const size = options?.size;

        setItems((currentItems) => {
            // Check if item with same product and size already exists
            const existingIndex = currentItems.findIndex(
                (item) => item.product.id === product.id && item.size === size
            );

            if (existingIndex >= 0) {
                // Update quantity of existing item
                const updated = [...currentItems];
                updated[existingIndex] = {
                    ...updated[existingIndex],
                    quantity: updated[existingIndex].quantity + quantity,
                };
                return updated;
            } else {
                // Add new item
                const newItem: CartItem = {
                    id: `${product.id}-${size || 'no-size'}-${Date.now()}`,
                    product,
                    size,
                    quantity,
                };
                return [...currentItems, newItem];
            }
        });
    };

    const removeFromCart = (itemId: string) => {
        setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
    };

    const updateQuantity = (itemId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(itemId);
            return;
        }

        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === itemId ? { ...item, quantity } : item
            )
        );
    };

    const clearCart = () => {
        setItems([]);
    };

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                items,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                totalItems,
                totalPrice,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
