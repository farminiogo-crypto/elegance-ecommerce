import { PrismaClient } from '@prisma/client';
import { products } from '../src/data/products'; // Import static products

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // 1. Create default Brand
    const brand = await prisma.brand.create({
        data: {
            name: 'ÉLÉGANCE',
            primaryColor: '#000000',
            country: 'Egypt',
        },
    });

    // 2. Create Categories
    const categories = [
        { name: 'Shirts', slug: 'shirts', genderScope: 'men' },
        { name: 'Trousers', slug: 'trousers', genderScope: 'men' },
        { name: 'Jeans', slug: 'jeans', genderScope: 'men' },
        { name: 'Blazers', slug: 'blazers', genderScope: 'men' },
        { name: 'Knitwear', slug: 'knitwear', genderScope: 'unisex' },
        { name: 'Outerwear', slug: 'outerwear', genderScope: 'unisex' },
        { name: 'Dresses', slug: 'dresses', genderScope: 'women' },
        { name: 'Skirts', slug: 'skirts', genderScope: 'women' },
        { name: 'Blouses', slug: 'blouses', genderScope: 'women' },
        { name: 'Accessories', slug: 'accessories', genderScope: 'unisex' },
        { name: 'Sportswear', slug: 'sportswear', genderScope: 'unisex' },
    ];

    const categoryMap = new Map();

    for (const cat of categories) {
        const created = await prisma.category.upsert({
            where: {
                slug_genderScope: {
                    slug: cat.slug,
                    genderScope: cat.genderScope
                }
            },
            update: {},
            create: cat,
        });
        categoryMap.set(cat.slug, created.id);
    }

    // 3. Create Products
    for (const p of products) {
        // Map static mainCategory to DB category ID
        let catSlug = p.mainCategory + 's';

        // Handle exceptions
        if (['knitwear', 'outerwear', 'sportswear', 'trousers', 'jeans', 'accessories'].includes(p.mainCategory)) {
            catSlug = p.mainCategory;
        }
        if (p.mainCategory === 'dress') catSlug = 'dresses';

        const categoryId = categoryMap.get(catSlug);

        if (!categoryId) {
            console.warn(`Category not found for product ${p.name}: ${p.mainCategory} -> ${catSlug}`);
            continue;
        }

        await prisma.product.upsert({
            where: { id: p.id },
            update: {},
            create: {
                id: p.id,
                name: p.name,
                slug: `${p.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-${p.id}`,
                gender: p.gender,
                mainCategoryId: categoryId,
                subCategory: p.subCategory,
                styleTags: JSON.stringify(p.styleTags),
                recommendedFor: JSON.stringify(p.recommendedFor),
                fit: p.fit,
                sizes: JSON.stringify(p.sizes),
                colors: JSON.stringify(p.colors),
                price: p.price,
                currency: p.currency,
                imageUrl: p.imageUrl,
                shortDescription: p.shortDescription,
                longDescription: p.longDescription,
                brandId: brand.id,
                isNew: p.isNew || false,
                isBestSeller: p.isBestSeller || false,
            },
        });
    }

    // 4. Create Admin User
    await prisma.user.upsert({
        where: { email: process.env.ADMIN_EMAIL || 'admin@elegance.com' },
        update: {},
        create: {
            email: process.env.ADMIN_EMAIL || 'admin@elegance.com',
            password: process.env.ADMIN_PASSWORD || 'admin123', // In real app, hash this!
            name: 'Admin User',
            role: 'admin',
        },
    });

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
