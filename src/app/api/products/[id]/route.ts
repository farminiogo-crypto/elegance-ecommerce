import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const product = await prisma.product.findUnique({
            where: { id: params.id },
            include: {
                mainCategory: true,
                collection: true,
            },
        });

        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        // Parse JSON fields
        const formattedProduct = {
            ...product,
            mainCategory: product.mainCategory.slug, // Flatten to string
            mainCategoryId: product.mainCategoryId, // Also include ID for forms
            collection: product.collection ? product.collection.name : undefined,
            styleTags: JSON.parse(product.styleTags),
            recommendedFor: JSON.parse(product.recommendedFor),
            sizes: JSON.parse(product.sizes),
            colors: JSON.parse(product.colors),
        };

        return NextResponse.json(formattedProduct);
    } catch (error) {
        console.error('Error fetching product:', error);
        return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();

        // Get the current product to use for defaults and validation
        const currentProduct = await prisma.product.findUnique({
            where: { id: params.id }
        });

        if (!currentProduct) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        // Build update data explicitly - ONLY include valid Prisma model fields
        const updateData: {
            name?: string;
            slug?: string;
            gender?: string;
            mainCategoryId?: string;
            subCategory?: string;
            styleTags?: string;
            recommendedFor?: string;
            fit?: string;
            sizes?: string;
            colors?: string;
            price?: number;
            currency?: string;
            imageUrl?: string;
            shortDescription?: string;
            longDescription?: string;
            descriptionEn?: string;
            descriptionAr?: string;
            seoTitle?: string;
            seoSlug?: string;
            aiNotes?: string;
            collectionId?: string;
            brandId?: string;
            isActive?: boolean;
            isNew?: boolean;
            isBestSeller?: boolean;
            oneSize?: boolean;
        } = {};

        // Simple string/number/boolean fields
        if (body.name !== undefined) updateData.name = body.name;
        if (body.gender !== undefined) updateData.gender = body.gender;
        if (body.subCategory !== undefined) updateData.subCategory = body.subCategory;
        if (body.fit !== undefined) updateData.fit = body.fit;
        if (body.price !== undefined) updateData.price = parseFloat(body.price);
        if (body.currency !== undefined) updateData.currency = body.currency;
        if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;
        if (body.shortDescription !== undefined) updateData.shortDescription = body.shortDescription;
        if (body.longDescription !== undefined) updateData.longDescription = body.longDescription;
        if (body.descriptionEn !== undefined) updateData.descriptionEn = body.descriptionEn;
        if (body.descriptionAr !== undefined) updateData.descriptionAr = body.descriptionAr;
        if (body.seoTitle !== undefined) updateData.seoTitle = body.seoTitle;
        if (body.seoSlug !== undefined) updateData.seoSlug = body.seoSlug;
        if (body.aiNotes !== undefined) updateData.aiNotes = body.aiNotes;
        if (body.collectionId !== undefined) updateData.collectionId = body.collectionId;
        if (body.brandId !== undefined) updateData.brandId = body.brandId;
        if (body.isActive !== undefined) updateData.isActive = body.isActive;
        if (body.isNew !== undefined) updateData.isNew = body.isNew;
        if (body.isBestSeller !== undefined) updateData.isBestSeller = body.isBestSeller;

        // JSON fields - stringify arrays
        if (body.styleTags !== undefined) updateData.styleTags = JSON.stringify(body.styleTags);
        if (body.recommendedFor !== undefined) updateData.recommendedFor = JSON.stringify(body.recommendedFor);
        if (body.colors !== undefined) updateData.colors = JSON.stringify(body.colors);

        // Handle slug generation if provided or empty
        if (body.slug !== undefined) {
            let baseSlug = body.slug;
            if (!baseSlug || baseSlug.trim().length === 0) {
                const nameForSlug = body.name || currentProduct.name;
                baseSlug = nameForSlug
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '');
            }

            // Check for uniqueness (excluding current product)
            let finalSlug = baseSlug;
            let counter = 1;
            while (true) {
                const existing = await prisma.product.findFirst({
                    where: {
                        slug: finalSlug,
                        NOT: { id: params.id }
                    },
                });
                if (!existing) break;
                finalSlug = `${baseSlug}-${counter++}`;
            }
            updateData.slug = finalSlug;
        }

        // Handle Category update - prefer ID over slug
        if (body.mainCategoryId) {
            const cat = await prisma.category.findUnique({ where: { id: body.mainCategoryId } });
            if (!cat) {
                return NextResponse.json({ error: 'Invalid Category ID' }, { status: 400 });
            }
            updateData.mainCategoryId = body.mainCategoryId;
        } else if (body.mainCategory && typeof body.mainCategory === 'string') {
            // Fallback: find category by slug + gender
            const productGender = body.gender || currentProduct.gender || 'men';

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
                updateData.mainCategoryId = cat.id;
            }
            // Note: We don't fail if category not found by slug during PATCH - just ignore
        }

        // Handle One Size logic
        const isOneSize = body.oneSize !== undefined ? body.oneSize : currentProduct.oneSize;
        updateData.oneSize = isOneSize;

        if (isOneSize) {
            // Force empty sizes array for one-size products
            updateData.sizes = JSON.stringify([]);
        } else if (body.sizes !== undefined) {
            // Validate sizes if provided and not one-size
            const sizesArray = Array.isArray(body.sizes) ? body.sizes : [];
            if (sizesArray.length === 0 && !isOneSize) {
                return NextResponse.json({
                    error: 'At least one size is required when "One Size" is not checked'
                }, { status: 400 });
            }
            updateData.sizes = JSON.stringify(sizesArray);
        }

        const product = await prisma.product.update({
            where: { id: params.id },
            data: updateData,
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error('Error updating product:', error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        // Soft delete (isActive = false)
        const product = await prisma.product.update({
            where: { id: params.id },
            data: { isActive: false },
        });

        return NextResponse.json({ message: 'Product deactivated', product });
    } catch (error) {
        console.error('Error deleting product:', error);
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
    }
}
