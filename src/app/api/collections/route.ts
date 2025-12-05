import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() {
    try {
        const collections = await prisma.collection.findMany({
            include: {
                _count: {
                    select: { products: true },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return NextResponse.json(collections);
    } catch (error) {
        console.error('Error fetching collections:', error);
        return NextResponse.json({ error: 'Failed to fetch collections' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, slug, description, imageUrl, isActive } = body;

        if (!name || !slug) {
            return NextResponse.json({ error: 'Name and Slug are required' }, { status: 400 });
        }

        const collection = await prisma.collection.create({
            data: {
                name,
                slug,
                description,
                imageUrl,
                isActive: isActive ?? true,
            },
        });

        return NextResponse.json(collection);
    } catch (error) {
        console.error('Error creating collection:', error);
        return NextResponse.json({ error: 'Failed to create collection' }, { status: 500 });
    }
}
