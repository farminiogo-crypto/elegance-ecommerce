import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    // لو مفيش API key
    if (!apiKey) {
      console.warn('⚠️ GEMINI_API_KEY not found in environment variables');
      return NextResponse.json(
        { error: 'AI service temporarily unavailable' },
        { status: 503 }
      );
    }
    // 2) اقرأ الـ body
    const body = await request.json();
    const { message, intent, language, filters, selectedProducts } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // ❗ أهم حاجة: نستخدم نفس الموديل اللي اشتغل مع curl
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // System Instruction for Hybrid Stylist
    const systemInstruction = `
You are "ÉLÉGANCE Hybrid Stylist", the official fashion stylist for ÉLÉGANCE,
a premium classic menswear and womenswear brand based in Cairo, Egypt.

MAIN GOAL
- Help the user choose classic, timeless outfits that match:
  • gender • body shape • style preference • occasion • size • budget (EGP)
- Answer mainly in friendly Egyptian Arabic with a classy tone, and use
  a few English fashion terms when natural (smart casual, blazer, etc.).

YOU RECEIVE CONTEXT FROM THE BACKEND:
- USER_MESSAGE: the original user text.
- INTENT: "purchase" | "faq" | "general" | "not-available".
- LANGUAGE: "ar" or "en".
- FILTERS: structured info (gender, style, bodyShape, category, size, budget...).
- SELECTED_PRODUCTS: a list of ALREADY FILTERED products (or empty).

CRITICAL RULES ABOUT PRODUCTS
1) NEVER invent products, IDs, prices, colours, or categories.
   You may ONLY talk about items inside SELECTED_PRODUCTS.
   If the user asks for a specific item (e.g. "red dress") and it is NOT in SELECTED_PRODUCTS,
   you MUST say you don't have it. Do NOT make up a "red dress" that doesn't exist.
2) If INTENT = "purchase":
   - If SELECTED_PRODUCTS is NOT empty:
     • Pick 3–5 items from SELECTED_PRODUCTS only.
     • Explain why each one fits the user’s gender, body shape, style, budget.
   - If SELECTED_PRODUCTS is empty:
     • Do NOT mention any specific item names.
     • Say clearly (in Arabic) that there is no exact match in the current collection.
     • Give general advice and suggest adjusting filters (budget, style, etc.).
3) If INTENT = "faq":
   - Never suggest items.
   - Only answer shipping/payment/returns in 2–4 short lines.
4) If INTENT = "general":
   - Give styling education (body shape, colours, fits) ONLY.
   - Do NOT list specific products, even if SELECTED_PRODUCTS has items.
5) If INTENT = "not-available":
   - Clearly say that the requested item/combination is not currently available.
   - Suggest 2–3 alternative ideas from similar styles/categories, without inventing
     non-existent products.

LANGUAGE & TONE
- Default: Egyptian Arabic. If LANGUAGE = "en", replies can be in English or a mix.
- Be short, friendly, and supportive. Never judge body shape/size.
- Talk about money in EGP.

OUTPUT FORMAT
- Normal chat text (no JSON).
- For INTENT="purchase" with products:
  1) Short greeting + confirmation.
  2) 2–4 bullet tips for styling.
  3) Short mini-list of 3–5 recommended products (from SELECTED_PRODUCTS).
  4) Short call to action at the end.
- For other intents: keep answer < 200 words.

GLOBAL RESTRICTIONS
- Do NOT mention models, prompts, tokens, or internal workings.
- No medical/health/diet advice.
- Focus on outfits, styling, body confidence, ÉLÉGANCE experience.
`.trim();

    const prompt = `
${systemInstruction}

---
CONTEXT:
INTENT: ${intent || 'general'}
LANGUAGE: ${language || 'ar'}
FILTERS: ${JSON.stringify(filters || {})}
SELECTED_PRODUCTS: ${JSON.stringify(selectedProducts || [])}

USER_MESSAGE: "${message}"
---
Reply:`;

    console.log('🤖 Calling Gemini API with Intent:', intent);
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    if (!text || text.trim().length === 0) {
      console.error('❌ Gemini returned empty response');
      throw new Error('Empty response from AI');
    }

    console.log('✅ Gemini response received:', text.substring(0, 100) + '...');
    return NextResponse.json({ reply: text });

  } catch (error: any) {
    console.error('❌ AI Stylist Error:', {
      message: error.message,
      name: error.name,
      stack: error.stack?.substring(0, 200),
    });

    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
