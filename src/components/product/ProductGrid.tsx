import type { Product } from '../../types/product';
import ProductCard from './ProductCard';
import styles from './ProductGrid.module.css';

interface Props {
  products: Product[];
}

export default function ProductGrid({ products }: Props) {
  return (
    <div className={styles.grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
