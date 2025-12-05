import './globals.css';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import ChatWidget from '../components/chat/ChatWidget';
import { AdminProductsProvider } from '../context/AdminProductsContext';
import { CartProvider } from '../context/CartContext';
import { UserProvider } from '../context/UserContext';
import { WishlistProvider } from '../context/WishlistContext';
import { ThemeProvider } from '../context/ThemeContext';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'ÉLÉGANCE – Timeless Classics',
  description: 'Fashion e-commerce project for classic, elegant pieces.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <AdminProductsProvider>
            <UserProvider>
              <WishlistProvider>
                <CartProvider>
                  <Header />
                  <main style={{ minHeight: '70vh' }}>{children}</main>
                  <ChatWidget />
                  <Footer />
                </CartProvider>
              </WishlistProvider>
            </UserProvider>
          </AdminProductsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
