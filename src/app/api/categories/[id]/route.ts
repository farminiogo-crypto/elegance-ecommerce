import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json();
        const { name, slug, genderScope } = body;

        // Check if category exists
        const existing = await prisma.category.findUnique({
            where: { id: params.id },
        });

        if (!existing) {
            return NextResponse.json({ error: 'Category not found' }, { status: 404 });
        }

        // Check for duplicate slug if slug is changing
        if (slug && slug !== existing.slug) {
            const duplicate = await prisma.category.findFirst({
                where: {
                    slug: slug,
                    genderScope: genderScope || existing.genderScope,
                    NOT: { id: params.id },
                },
            });

            if (duplicate) {
                return NextResponse.json(
                    { error: 'Category with this slug and scope already exists' },
                    { status: 400 }
                );
            }
        }

        const updatedCategory = await prisma.category.update({
            where: { id: params.id },
            data: {
                name: name || undefined,
                slug: slug || undefined,
                genderScope: genderScope || undefined,
            },
        });

        return NextResponse.json(updatedCategory);
    } catch (error) {
        console.error('Error updating category:', error);
        return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        // Check if category is used by any products
        const productsCount = await prisma.product.count({
            where: { mainCategoryId: params.id },
        });

        if (productsCount > 0) {
            return NextResponse.json(
                { error: `Cannot delete category: used by ${productsCount} products` },
                { status: 400 }
            );
        }

        await prisma.category.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting category:', error);
        return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
    }
}
