'use client';

import { useCart } from '../../context/CartContext';
import Link from 'next/link';
import styles from './Cart.module.css';

export default function CartPage() {
    const { items, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();

    if (items.length === 0) {
        return (
            <div className={styles.emptyCart}>
                <div className={styles.emptyContent}>
                    <h1>Your Cart is Empty</h1>
                    <p>Start adding some timeless pieces to your collection.</p>
                    <Link href="/shop" className="btn btn-primary">
                        Explore Collection
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className="section-title">Shopping Cart</h1>
                <button onClick={clearCart} className={styles.clearButton}>
                    Clear Cart
                </button>
            </div>

            <div className={styles.cartLayout}>
                <div className={styles.itemsSection}>
                    {items.map((item) => (
                        <div key={item.id} className={styles.cartItem}>
                            <div className={styles.itemImage}>
                                <img src={item.product.imageUrl} alt={item.product.name} />
                            </div>

                            <div className={styles.itemDetails}>
                                <Link href={`/shop/${item.product.id}`} className={styles.itemName}>
                                    {item.product.name}
                                </Link>
                                <p className={styles.itemDesc}>{item.product.shortDescription}</p>
                                {item.size && (
                                    <p className={styles.itemSize}>Size: {item.size}</p>
                                )}
                                <p className={styles.itemPrice}>{item.product.price} EGP</p>
                            </div>

                            <div className={styles.itemActions}>
                                <div className={styles.quantityControl}>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        className={styles.quantityBtn}
                                        aria-label="Decrease quantity"
                                    >
                                        −
                                    </button>
                                    <span className={styles.quantity}>{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        className={styles.quantityBtn}
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </button>
                                </div>

                                <button
                                    onClick={() => removeFromCart(item.id)}
                                    className={styles.removeBtn}
                                >
                                    Remove
                                </button>
                            </div>

                            <div className={styles.itemTotal}>
                                {item.product.price * item.quantity} EGP
                            </div>
                        </div>
                    ))}
                </div>

                <div className={styles.summarySection}>
                    <div className={styles.summary}>
                        <h2>Order Summary</h2>

                        <div className={styles.summaryRow}>
                            <span>Subtotal</span>
                            <span>{totalPrice} EGP</span>
                        </div>

                        <div className={styles.summaryRow}>
                            <span>Shipping</span>
                            <span>Calculated at checkout</span>
                        </div>

                        <div className={styles.summaryDivider} />

                        <div className={styles.summaryTotal}>
                            <span>Total</span>
                            <span>{totalPrice} EGP</span>
                        </div>

                        <button className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-6)' }}>
                            Proceed to Checkout
                        </button>

                        <Link href="/shop" className={styles.continueShopping}>
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
