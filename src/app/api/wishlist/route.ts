import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
        return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    try {
        const wishlist = await prisma.wishlistItem.findMany({
            where: { userId },
            include: {
                product: true,
            },
        });
        return NextResponse.json(wishlist);
    } catch (error) {
        console.error('Error fetching wishlist:', error);
        return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, productId } = body;

        if (!userId || !productId) {
            return NextResponse.json({ error: 'User ID and Product ID are required' }, { status: 400 });
        }

        // Check if already exists
        const existing = await prisma.wishlistItem.findFirst({
            where: { userId, productId },
        });

        if (existing) {
            return NextResponse.json(existing); // Already in wishlist
        }

        const item = await prisma.wishlistItem.create({
            data: {
                userId,
                productId,
            },
        });

        return NextResponse.json(item);
    } catch (error) {
        console.error('Error adding to wishlist:', error);
        return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const productId = searchParams.get('productId');

    if (!userId || !productId) {
        return NextResponse.json({ error: 'User ID and Product ID are required' }, { status: 400 });
    }

    try {
        await prisma.wishlistItem.deleteMany({
            where: {
                userId,
                productId,
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error removing from wishlist:', error);
        return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 });
    }
}
