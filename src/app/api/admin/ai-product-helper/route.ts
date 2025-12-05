import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI service temporarily unavailable' },
                { status: 503 }
            );
        }

        const body = await request.json();
        const { mode, product } = body;

        if (!product || !product.name) {
            return NextResponse.json(
                { error: 'Product data is required' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const systemPrompt = `
You are "ÉLÉGANCE Product Content Assistant", an expert copywriter for a
luxury classic fashion brand in Egypt. You write short, elegant product
descriptions in English and Modern Standard Arabic, suggest style tags,
body shapes, occasions, and SEO titles/slugs.

You only work with the structured product data provided by the system and NEVER invent prices.

OUTPUT JSON FORMAT:
{
  "descriptionEn": "...",
  "descriptionAr": "...",
  "styleTags": ["tag1", "tag2"],
  "recommendedFor": ["pear", "apple"],
  "seoTitle": "...",
  "seoSlug": "...",
  "aiNotes": "..."
}
`.trim();

        const userPrompt = `
Task Mode: ${mode}
Product Data: ${JSON.stringify(product)}

Generate the requested content based on the product data.
Return ONLY valid JSON.
`;

        const result = await model.generateContent(systemPrompt + userPrompt);
        const text = result.response.text();

        // Clean up markdown code blocks if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonResponse = JSON.parse(cleanText);

        return NextResponse.json(jsonResponse);

    } catch (error: any) {
        console.error('❌ Admin AI Helper Error:', error);
        return NextResponse.json(
            { error: 'Failed to generate content' },
            { status: 500 }
        );
    }
}
