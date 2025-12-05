import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import type { Prisma } from '@prisma/client';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    // Filters
    const gender = searchParams.get('gender');
    const category = searchParams.get('category'); // slug
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const search = searchParams.get('search');
    const styles = searchParams.get('styles')?.split(',');
    const bodyShapes = searchParams.get('bodyShapes')?.split(',');

    const where: Prisma.ProductWhereInput = {
        isActive: true,
    };

    if (gender) {
        where.gender = gender;
    }

    if (category) {
        where.mainCategory = {
            slug: category,
        };
    }

    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = parseFloat(minPrice);
        if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (search) {
        where.OR = [
            { name: { contains: search } }, // Case-insensitive handled by DB usually, but SQLite is case-insensitive for ASCII
            { shortDescription: { contains: search } },
        ];
    }

    // Note: Filtering by JSON fields (styleTags, recommendedFor) in SQLite/Prisma is tricky.
    // For now, we fetch and filter in memory if these params are present, OR use simple string contains if stored as string.
    // Since we stored them as JSON string, we can use `contains`.

    if (styles && styles.length > 0) {
        where.AND = styles.map(s => ({
            styleTags: { contains: s }
        }));
    }

    if (bodyShapes && bodyShapes.length > 0) {
        // If where.AND is already array, push to it
        const shapeFilters = bodyShapes.map(s => ({
            recommendedFor: { contains: s }
        }));

        if (Array.isArray(where.AND)) {
            (where.AND as any[]).push(...shapeFilters);
        } else {
            where.AND = shapeFilters;
        }
    }

    try {
        const products = await prisma.product.findMany({
            where,
            include: {
                mainCategory: true,
                collection: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Parse JSON fields for frontend and flatten relations
        const formattedProducts = products.map(p => ({
            ...p,
            mainCategory: p.mainCategory.slug, // Return slug as string to match frontend type
            collection: p.collection ? p.collection.name : undefined, // Return name as string
            styleTags: JSON.parse(p.styleTags),
            recommendedFor: JSON.parse(p.recommendedFor),
            sizes: JSON.parse(p.sizes),
            colors: JSON.parse(p.colors),
        }));

        return NextResponse.json(formattedProducts);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    // Simple Admin Check (TODO: Middleware)
    // For now, we assume this endpoint is protected or we check a header/cookie here if needed.

    try {
        const body = await request.json();

        // Validate required fields (basic)
        if (!body.name || !body.price || !body.imageUrl) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Find category ID by slug or ID
        let categoryId = body.mainCategoryId;

        // If no ID provided, try to find by slug (passed as mainCategory)
        if (!categoryId && body.mainCategory) {
            // Since slug is not unique anymore, we need to find a category that matches the slug AND is compatible with the product gender
            const productGender = body.gender || 'men';

            // Priority 1: Exact match for gender
            let cat = await prisma.category.findFirst({
                where: {
                    slug: body.mainCategory,
                    genderScope: productGender
                }
            });

            // Priority 2: Unisex match
            if (!cat) {
                cat = await prisma.category.findFirst({
                    where: {
                        slug: body.mainCategory,
                        genderScope: 'unisex'
                    }
                });
            }

            if (cat) {
                categoryId = cat.id;
            } else {
                console.warn(`[products] Category slug not found or incompatible: ${body.mainCategory} for ${productGender}`);
                // Don't return error yet, try auto-creation if name provided
            }
        }

        const categoryName = body.categoryName;

        // Smart Category Creation Logic
        if (!categoryId && categoryName && typeof categoryName === 'string' && categoryName.trim().length > 0) {
            const normalizedName = categoryName.trim();
            // Generate slug: lowercase, replace spaces with -, remove unsafe chars
            const slug = `${normalizedName}-${body.gender || 'men'}`
                .toLowerCase()
                .replace(/\s+/g, '-')
                .replace(/[^a-z0-9-]/g, '');

            console.log(`[products] Auto-detecting category: "${normalizedName}" (slug: ${slug})`);

            // Try to find existing category
            const existingCategory = await prisma.category.findFirst({
                where: {
                    OR: [
                        { slug: slug },
                        { name: normalizedName } // Optional: match by name too
                    ]
                }
            });

            if (existingCategory) {
                console.log("[products] Using existing category", existingCategory.id);
                categoryId = existingCategory.id;
            } else {
                // Create new category
                try {
                    const newCategory = await prisma.category.create({
                        data: {
                            name: normalizedName,
                            slug: slug,
                            genderScope: body.gender || 'men', // Default to product gender
                        }
                    });
                    console.log("[products] Auto-created new category", newCategory.id, normalizedName);
                    categoryId = newCategory.id;
                } catch (err) {
                    console.error("[products] Failed to auto-create category:", err);
                    return NextResponse.json({ error: 'Failed to auto-create category' }, { status: 500 });
                }
            }
        }

        if (!categoryId) {
            return NextResponse.json({ error: 'Invalid Category: not found' }, { status: 400 });
        }

        // Validate Category Gender Scope
        const category = await prisma.category.findUnique({ where: { id: categoryId } });
        if (!category) {
            return NextResponse.json({ error: 'Invalid Category: not found' }, { status: 400 });
        }

        const productGender = body.gender;
        const isCompatible = category.genderScope === 'unisex' || category.genderScope === productGender;

        if (!isCompatible) {
            console.warn(`[products] Gender mismatch: Category ${category.slug} (${category.genderScope}) vs Product (${productGender})`);
            return NextResponse.json({
                error: `Invalid Category: gender mismatch ("${category.name}" is ${category.genderScope}, product is ${productGender})`
            }, { status: 400 });
        }

        // Generate Unique Slug
        let baseSlug = body.slug;
        if (!baseSlug || baseSlug.trim().length === 0) {
            baseSlug = body.name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
        }

        let finalSlug = baseSlug;
        let counter = 1;

        while (true) {
            const existing = await prisma.product.findUnique({
                where: { slug: finalSlug },
            });
            if (!existing) break;
            finalSlug = `${baseSlug}-${counter++}`;
        }

        // Create Product
        const product = await prisma.product.create({
            data: {
                // Schema says: id String @id. So we MUST provide ID if not default. 
                // Actually, for new products, we should generate UUID if not provided.
                // Let's update schema to @default(uuid()) for Product ID or handle it here.
                // For compatibility with "men-shirt-01", we kept it string.
                // So we generate one if missing.
                id: body.id || `custom-${Date.now()}`,
                name: body.name,
                slug: finalSlug,
                gender: body.gender,
                mainCategoryId: categoryId,
                subCategory: body.subCategory,
                styleTags: JSON.stringify(body.styleTags || []),
                recommendedFor: JSON.stringify(body.recommendedFor || []),
                fit: body.fit || 'regular',
                sizes: JSON.stringify(body.oneSize ? [] : (body.sizes || [])),
                colors: JSON.stringify(body.colors || []),
                price: parseFloat(body.price),
                currency: body.currency || 'EGP',
                imageUrl: body.imageUrl,
                shortDescription: body.shortDescription,
                longDescription: body.longDescription,
                collectionId: body.collectionId,
                isNew: body.isNew || false,
                isActive: true,
                oneSize: body.oneSize || false,

                // AI Fields
                descriptionEn: body.descriptionEn,
                descriptionAr: body.descriptionAr,
                seoTitle: body.seoTitle,
                seoSlug: body.seoSlug, // We prefer our generated slug, but can store this if needed for SEO meta
                aiNotes: body.aiNotes,
            },
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error('Error creating product:', error);
        return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
    }
}
