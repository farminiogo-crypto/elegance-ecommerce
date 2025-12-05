'use client';

import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Product, Size } from '../../types/product';

interface AddToCartButtonProps {
    product: Product;
}

export default function AddToCartButton({ product }: AddToCartButtonProps) {
    const { addToCart } = useCart();
    const [selectedSize, setSelectedSize] = useState<Size | ''>('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handleAddToCart = () => {
        if (!product.oneSize && product.sizes.length > 0 && !selectedSize) {
            alert('Please select a size / الرجاء اختيار المقاس');
            return;
        }

        addToCart(product, { size: selectedSize || undefined, quantity: 1 });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    return (
        <div style={{ marginTop: '1.5rem' }}>
            {/* Show size selector only if NOT oneSize and has sizes */}
            {!product.oneSize && product.sizes.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                    <label
                        htmlFor="size-select"
                        style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}
                    >
                        اختر المقاس / Select Size
                    </label>
                    <select
                        id="size-select"
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value as Size)}
                        style={{
                            width: '100%',
                            padding: '0.8rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '1rem',
                            backgroundColor: 'white'
                        }}
                    >
                        <option value="">Choose a size</option>
                        {product.sizes.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Show message for One Size */}
            {product.oneSize && (
                <div style={{ marginBottom: '1.5rem', color: '#555', fontStyle: 'italic' }}>
                    One Size (Fits most)
                </div>
            )}

            <button
                onClick={handleAddToCart}
                className="btn btn-primary"
                style={{ width: '100%', padding: '1rem' }}
            >
                Add to Cart
            </button>

            {showSuccess && (
                <div style={{
                    marginTop: '1rem',
                    padding: '0.8rem',
                    backgroundColor: '#e6f4ea',
                    color: '#1e7e34',
                    borderRadius: '4px',
                    textAlign: 'center'
                }}>
                    ✓ Added to cart!
                </div>
            )}
        </div>
    );
}
