import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { Size, MainCategory, Gender, Fit, CurrencyCode } from '../../../types/product';
import { prisma } from '../../../lib/prisma';
import AddToCartButton from '../../../components/product/AddToCartButton';
import styles from './ProductDetail.module.css';

// Force dynamic rendering since we're fetching data
export const dynamic = 'force-dynamic';

async function getProduct(slug: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        mainCategory: true,
        collection: true,
      },
    });
    return product;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);

  if (!product) {
    notFound();
  }

  // Parse JSON fields
  const sizes = JSON.parse(product.sizes as string);
  const colors = JSON.parse(product.colors as string);
  const styleTags = JSON.parse(product.styleTags as string);
  const recommendedFor = JSON.parse(product.recommendedFor as string);

  // Generate meaningful alt text
  const altText = `${product.gender === 'men' ? "Men's" : "Women's"} ${product.fit} ${product.name.toLowerCase()}`;

  return (
    <div className={styles.container}>
      {/* Breadcrumbs */}
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className={styles.separator}>/</span>
        <Link href="/shop">Shop</Link>
        <span className={styles.separator}>/</span>
        <Link href={`/shop?gender=${product.gender}`}>
          {product.gender === 'men' ? 'Men' : 'Women'}
        </Link>
        <span className={styles.separator}>/</span>
        <span className={styles.currentPage}>{product.name}</span>
      </nav>

      <div className={styles.productDetail}>
        <div className={styles.imageSection}>
          <div className={styles.imageWrapper}>
            {/* Using standard img tag for now as per project convention/warnings, or switch to Image if configured */}
            <img
              src={product.imageUrl}
              alt={altText}
              className={styles.image}
            />
          </div>
        </div>

        <div className={styles.infoSection}>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.shortDescription}>{product.shortDescription}</p>
          <div className={styles.price}>
            {product.price} {product.currency}
          </div>

          <div className={styles.details}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Gender:</span>
              <span className={styles.detailValue}>
                {product.gender === 'women' ? 'Women' : 'Men'}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Available Sizes:</span>
              <span className={styles.detailValue}>
                {product.oneSize ? 'One Size' : (sizes.length > 0 ? sizes.join(', ') : 'N/A')}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Fit:</span>
              <span className={styles.detailValue}>
                {product.fit.replace('-', ' ')}
              </span>
            </div>
            {product.collection && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Collection:</span>
                <span className={styles.detailValue}>
                  {product.collection.name}
                </span>
              </div>
            )}
          </div>

          <AddToCartButton product={{
            ...product,
            gender: product.gender as Gender,
            subCategory: product.subCategory || undefined,
            fit: product.fit as Fit,
            currency: product.currency as CurrencyCode,
            shortDescription: product.shortDescription || '',
            longDescription: product.longDescription || '',
            descriptionEn: product.descriptionEn || undefined,
            descriptionAr: product.descriptionAr || undefined,
            seoTitle: product.seoTitle || undefined,
            seoSlug: product.seoSlug || undefined,
            aiNotes: product.aiNotes || undefined,
            sizes,
            colors,
            styleTags,
            recommendedFor,
            mainCategory: product.mainCategory.slug as MainCategory,
            collection: product.collection?.name,
            oneSize: product.oneSize
          }} />

          {recommendedFor.length > 0 && (
            <div className={styles.fitTips}>
              <h3>Fit Tips</h3>
              <ul>
                {recommendedFor.slice(0, 3).map((bodyType: string) => (
                  <li key={bodyType}>
                    Recommended for <strong>{bodyType.replace(/([A-Z])/g, ' $1').trim()}</strong> body type
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.tags}>
            {styleTags.map((tag: string) => (
              <span key={tag} className={styles.tag}>
                {tag.replace('-', ' ')}
              </span>
            ))}
          </div>

          <div className={styles.longDescription}>
            <h3>Description</h3>
            <p>{product.longDescription}</p>
            {product.descriptionEn && (
              <div style={{ marginTop: '1rem', fontStyle: 'italic', color: '#555' }}>
                {product.descriptionEn}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
