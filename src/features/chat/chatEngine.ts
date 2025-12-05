/**
 * Premium ÉLÉGANCE Stylist Chat Engine
 *
 * Enhanced local, rule-based chat engine with:
 * - Advanced bilingual NLP (Arabic + English)
 * - Smart product scoring algorithm
 * - Friendly Egyptian Arabic responses
 * - FAQ handling for shipping, returns, payment
 * - Intent detection (Purchase vs FAQ vs General)
 *
 * No network requests, no external AI APIs – everything is rule-based.
 */

import type {
  Product,
  BodyShape,
  StyleTag,
  Size,
  MainCategory,
  Gender,
} from '../../types/product';
import type {
  AssistantReply,
  UserPreferences,
  BudgetRange,
} from '../../types/assistant';

// --- Detection helpers ---------------------------------------------------

type FAQTopic = 'shipping' | 'returns' | 'payment' | 'delivery-time';
type UserTone = 'male' | 'female' | 'neutral';
export type ChatLanguage = 'ar' | 'en' | 'auto';
export type ChatIntent = 'purchase' | 'faq' | 'general' | 'not-available';

const CHAT_LANGUAGE_STORAGE_KEY = 'elegance-chat-language';

// Helper to check if text contains any of the keywords
function containsAny(text: string, keywords: string[]): boolean {
  return keywords.some((k) => text.includes(k));
}

// Detect language from message content
function detectLanguageFromMessage(message: string): ChatLanguage {
  // Simple heuristic: check for Arabic characters
  const hasArabic = /[\u0600-\u06FF]/.test(message);
  if (hasArabic) return 'ar';
  return 'en';
}

// Detect user's tone from gendered verb forms in Arabic
function detectUserTone(message: string): UserTone {
  const text = message.toLowerCase();

  // Female verb forms in Egyptian Arabic
  const femaleHints = ['عايزة', 'عاوزة', 'بتدوري', 'بتحبي', 'محتاجة'];

  // Male verb forms in Egyptian Arabic
  const maleHints = ['عايز', 'عاوز', 'بتدور', 'بتحب', 'محتاج'];

  const hasFemale = femaleHints.some((w) => text.includes(w));
  const hasMale = maleHints.some((w) => text.includes(w));

  if (hasFemale && !hasMale) return 'female';
  if (hasMale && !hasFemale) return 'male';
  return 'neutral';
}

function detectGender(text: string): Gender | undefined {
  const lower = text.toLowerCase();

  // Men keywords (Arabic + English)
  const menKeywords = [
    'رجالي',
    'رجال',
    'للرجال',
    'للراجل',
    'رجل',
    'men',
    'man',
    'male',
    'mens',
  ];

  // Women keywords (Arabic + English)
  const womenKeywords = [
    'حريمي',
    'نسائي',
    'نساء',
    'سيدات',
    'للستات',
    'بنات',
    'women',
    'woman',
    'female',
    'womens',
    'ladies',
  ];

  if (containsAny(lower, menKeywords)) return 'men';
  if (containsAny(lower, womenKeywords)) return 'women';

  // Verb-based detection: "عايز" (male), "عايزة" (female)
  if (text.includes('عايز ') || text.includes('عايز\n')) return 'men';
  if (text.includes('عايزة ') || text.includes('عايزة\n')) return 'women';

  return undefined;
}

function detectBodyShape(text: string): BodyShape | undefined {
  const lower = text.toLowerCase();

  // Pear shape
  if (
    containsAny(lower, [
      'كمثري',
      'كمثرية',
      'جسم كمثري',
      'أرداف واسعة',
      'pear',
    ])
  ) {
    return 'pear';
  }

  // Apple shape
  if (
    containsAny(lower, [
      'تفاح',
      'تفاحة',
      'جسم تفاحة',
      'كرش شوية',
      'بطن كبيرة',
      'apple',
    ])
  ) {
    return 'apple';
  }

  // Hourglass
  if (
    containsAny(lower, [
      'ساعة رملية',
      'ممتلئة من فوق وتحت',
      'منحنيات',
      'hourglass',
    ])
  ) {
    return 'hourglass';
  }

  // Rectangle
  if (
    containsAny(lower, ['مستطيل', 'رفيعة', 'جسم مستقيم', 'rectangle'])
  ) {
    return 'rectangle';
  }

  // Inverted Triangle
  if (
    containsAny(lower, [
      'مثلث مقلوب',
      'كتاف عريضة',
      'inverted triangle',
      'athletic',
    ])
  ) {
    return 'invertedTriangle';
  }

  // Plus Size
  if (
    containsAny(lower, ['plus size', 'بلاس سايز', 'مقاس كبير', 'ممتل'])
  ) {
    return 'plusSize';
  }

  // Petite
  if (containsAny(lower, ['قصير', 'قصيرة', 'petite', 'short'])) {
    return 'petite';
  }

  // Tall
  if (containsAny(lower, ['طويل', 'طويلة', 'tall'])) {
    return 'tall';
  }

  return undefined;
}

function detectStyleTags(text: string): StyleTag[] {
  const lower = text.toLowerCase();
  const styles = new Set<StyleTag>();

  // Classic/Minimal
  if (
    containsAny(lower, [
      'كلاسيك',
      'بسيط',
      'classic',
      'simple',
      'minimal',
      'minimalist',
    ])
  ) {
    styles.add('classic-minimal');
  }

  // Business Formal
  if (
    containsAny(lower, [
      'رسمي',
      'فورمال',
      'مكتب',
      'عمل',
      'شغل',
      'interview',
      'formal',
      'office',
      'business',
      'work',
    ])
  ) {
    styles.add('business-formal');
  }

  // Smart Casual
  if (
    containsAny(lower, [
      'سمارت كاجوال',
      'smart casual',
      'semi-formal',
      'semi formal',
    ])
  ) {
    styles.add('smart-casual');
  }

  // Evening/Party
  if (
    containsAny(lower, [
      'سهرة',
      'سهرا',
      'سواريه',
      'evening',
      'party',
      'مناسبة',
      'خطوبة',
      'زفاف',
      'فرح',
      'occasion',
    ])
  ) {
    styles.add('evening-classic');
  }

  // Casual Elegant
  if (
    containsAny(lower, [
      'كاجوال',
      'casual',
      'يومي',
      'مشوار',
      'كاجوال شيك',
      'elegant',
    ])
  ) {
    styles.add('casual-elegant');
  }

  return Array.from(styles);
}

function detectSize(text: string): Size | undefined {
  const lower = text.toLowerCase();

  // English sizes
  if (/\bxs\b/.test(lower)) return 'XS';
  if (/\bs\b/.test(lower)) return 'S';
  if (/\bm\b/.test(lower)) return 'M';
  if (/\bl\b/.test(lower)) return 'L';
  if (/\bxl\b/.test(lower)) return 'XL';
  if (/\bxxl\b|2xl\b/.test(lower)) return 'XXL';

  // Arabic sizes
  if (lower.includes('اكس سمول') || lower.includes('إكس سمول')) return 'XS';
  if (lower.includes('سمول')) return 'S';
  if (lower.includes('ميديم') || lower.includes('مديم')) return 'M';
  if (lower.includes('لارج') && !lower.includes('اكس')) return 'L';
  if (lower.includes('اكس لارج') || lower.includes('إكس لارج')) return 'XL';

  return undefined;
}

function detectCategory(text: string): MainCategory | undefined {
  const lower = text.toLowerCase();

  // Categories with both Arabic and English
  const categoryMap: [string[], MainCategory][] = [
    [['فستان', 'دريس', 'dress'], 'dress'],
    [['قميص', 'shirt'], 'shirt'],
    [['بلوزة', 'توب', 'blouse', 'top'], 'blouse'],
    [['تنورة', 'جيبة', 'skirt'], 'skirt'],
    [['جينز', 'jeans', 'denim'], 'jeans'],
    [
      ['بنطلون قماش', 'بنطلون', 'بنطال', 'trousers', 'pants', 'slacks'],
      'trousers',
    ],
    [['بليزر', 'جاكيت', 'blazer', 'jacket'], 'blazer'],
    [['نت', 'سويتر', 'knitwear', 'sweater', 'knit'], 'knitwear'],
    [['معطف', 'بالطو', 'coat', 'trench', 'outerwear'], 'outerwear'],
    [['ساعة', 'ساعه', 'ساعات', 'watch', 'watches', 'accessory', 'accessories', 'اكسسوار'], 'accessories' as MainCategory],
  ];

  for (const [keywords, category] of categoryMap) {
    if (containsAny(lower, keywords)) return category;
  }

  return undefined;
}

function detectBudget(text: string): BudgetRange | undefined {
  const numberMatches = text.match(/\d+(\.\d+)?/g);
  if (!numberMatches || numberMatches.length === 0) return undefined;

  const values = numberMatches.map((n) => Number(n)).filter((n) => !isNaN(n));
  if (values.length === 0) return undefined;

  const lower = text.toLowerCase();

  // Budget-related keywords
  const hasMaxWords = containsAny(lower, [
    'تحت',
    'أقل من',
    'اقل من',
    'under',
    'max',
    'up to',
    'لحد',
    'ميزانية',
    'budget',
  ]);

  const hasRangeWords = containsAny(lower, ['بين', 'between', 'from', 'to']);

  if (hasRangeWords && values.length >= 2) {
    return {
      min: values[0],
      max: values[1],
      currency: 'EGP',
    };
  }

  if (hasMaxWords) {
    return {
      max: values[values.length - 1],
      currency: 'EGP',
    };
  }

  // Single number - assume it's a max budget
  if (values.length === 1 && values[0] > 50) {
    return {
      max: values[0],
      currency: 'EGP',
    };
  }

  return undefined;
}

function detectFaq(text: string): FAQTopic | undefined {
  const lower = text.toLowerCase();

  // Shipping
  if (containsAny(lower, ['شحن', 'توصيل', 'توصل', 'delivery', 'shipping'])) {
    return 'shipping';
  }

  // Delivery time
  if (
    containsAny(lower, ['هتوصل امتى', 'مدة الشحن', 'delivery time', 'كام يوم'])
  ) {
    return 'delivery-time';
  }

  // Returns
  if (
    containsAny(lower, [
      'إرجاع',
      'ارجاع',
      'استرجاع',
      'رجع',
      'استبدال',
      'مرتجع',
      'returns',
      'return',
      'exchange',
    ])
  ) {
    return 'returns';
  }

  // Payment
  if (
    containsAny(lower, [
      'دفع',
      'payment',
      'pay',
      'visa',
      'فيزا',
      'ماستر',
      'بطاقة',
      'كاش',
      'cash',
      'cod',
    ])
  ) {
    return 'payment';
  }

  return undefined;
}

function getFaqAnswer(topic: FAQTopic): string {
  switch (topic) {
    case 'shipping':
    case 'delivery-time':
      return (
        '📦 **الشحن والتوصيل:**\n' +
        'إحنا بنقدّم شحن داخل مصر في خلال **2–5 أيام عمل** بعد تأكيد الطلب.\n' +
        'الشحن مجاني للطلبات فوق 500 جنيه، وتحت كده رسوم الشحن 50 جنيه.\n' +
        'هتوصلك رسالة تأكيد بمجرد ما الطلب يتشحن 🚚'
      );
    case 'returns':
      return (
        '🔄 **الاسترجاع والاستبدال:**\n' +
        'تقدر ترجع أو تستبدل المنتج خلال **14 يوم** من استلام الطلب.\n' +
        'الشرط الوحيد إن المنتج يكون بحالته الأصلية مع الكرت والتغليف.\n' +
        'هنرجّع المبلغ كامل أو نستبدل القطعة حسب ما تحب 😊'
      );
    case 'payment':
      return (
        '💳 **طرق الدفع المتاحة:**\n' +
        '• **الدفع أونلاين:** Visa أو MasterCard\n' +
        '• **الدفع عند الاستلام (COD):** كاش أو بطاقة\n' +
        'كل المعاملات آمنة ومشفرة 100% 🔒'
      );
    default:
      return '';
  }
}

// Translation helpers for bilingual replies
function translateBodyShape(bodyShape: BodyShape): string {
  const translations: Record<BodyShape, string> = {
    pear: 'كمثري (Pear)',
    apple: 'تفاحة (Apple)',
    hourglass: 'ساعة رملية (Hourglass)',
    rectangle: 'مستطيل (Rectangle)',
    invertedTriangle: 'مثلث مقلوب (Inverted Triangle)',
    plusSize: 'Plus Size',
    petite: 'Petite (قصيرة)',
    tall: 'Tall (طويلة)',
  };
  return translations[bodyShape];
}

function translateStyleTag(tag: StyleTag): string {
  const translations: Record<StyleTag, string> = {
    'classic-minimal': 'كلاسيك',
    'business-formal': 'فورمال',
    'smart-casual': 'سمارت كاجوال',
    'evening-classic': 'سواريه',
    'casual-elegant': 'كاجوال شيك',
  };
  return translations[tag];
}

// --- Watch & Accessory Helpers -------------------------------------------

export const isAccessoryCategory = (slug?: string | null) =>
  !!slug && slug.startsWith('accessories');

export const isWatchProduct = (p: Product) =>
  /watch|ساعة|ساعه|ساعات/i.test(p.name ?? '') ||
  p.styleTags?.includes('watch' as any);

// --- Intent Detection ----------------------------------------------------

function detectIntent(text: string, category?: MainCategory, faqTopic?: FAQTopic): ChatIntent {
  const lower = text.toLowerCase();

  if (faqTopic) return 'faq';

  // Watch specific detection
  const watchKeywords = [
    'ساعة',
    'ساعه',
    'ساعات',
    'ساعة يد',
    'ساعة كلاسيك',
    'watch',
    'watches',
    'wristwatch',
    'dress watch'
  ];

  if (containsAny(lower, watchKeywords)) {
    return 'purchase';
  }

  // Purchase intent keywords
  const purchaseKeywords = [
    'عايز', 'عايزة', 'عاوز', 'عاوزة', 'محتاج', 'محتاجة', 'بتدور', 'بتدوري',
    'اشتري', 'شراء', 'سعر', 'بكام', 'طقم', 'لبس', 'فستان', 'قميص', 'بنطلون',
    'رشحلي', 'اقترح', 'suggest', 'recommend', 'want', 'need', 'buy', 'looking for',
    'price', 'cost', 'outfit', 'dress', 'shirt', 'pants', 'trousers', 'blazer',
    'accessories', 'اكسسوار'
  ];

  if (category || containsAny(lower, purchaseKeywords)) {
    return 'purchase';
  }

  return 'general';
}

// --- Product Scoring Algorithm -------------------------------------------

interface ScoredProduct {
  product: Product;
  score: number;
}

function scoreProducts(
  products: Product[],
  preferences: UserPreferences,
  category?: MainCategory,
  isWatchRequest?: boolean
): Product[] {
  const scored: ScoredProduct[] = products.map((product) => {
    let score = 0;

    // +3 for gender match
    if (preferences.gender && product.gender === preferences.gender) {
      score += 3;
    }

    // +3 for category match
    if (category && product.mainCategory === category) {
      score += 3;
    }

    // +2 for each matching style tag
    if (preferences.stylePreference && preferences.stylePreference.length > 0) {
      const matchingStyles = preferences.stylePreference.filter((style) =>
        product.styleTags.includes(style),
      );
      score += matchingStyles.length * 2;
    }

    // +2 for body shape match (SKIP for accessories)
    if (
      preferences.bodyShape &&
      product.recommendedFor.includes(preferences.bodyShape)
    ) {
      score += 2;
    } else if (product.mainCategory === 'accessories' as MainCategory) {
      // Accessories usually fit all body shapes, so give them points to not penalize
      score += 1;
    }

    // +1 for size availability
    if (preferences.size && product.sizes.includes(preferences.size)) {
      score += 1;
    }

    // +1 for within budget
    if (preferences.budgetRange?.max && product.price <= preferences.budgetRange.max) {
      score += 1;
    }

    // Boost watches if requested
    if (isWatchRequest && isWatchProduct(product)) {
      score += 5;
    }

    return { product, score };
  });

  // Sort by score descending, then by price ascending
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.product.price - b.product.price;
  });

  // Filter out products with very low score if we have specific preferences
  // But keep at least some if possible
  return scored.map((sp) => sp.product);
}

// --- Analysis & Helper Export --------------------------------------------

export interface MessageAnalysis {
  intent: ChatIntent;
  preferences: UserPreferences;
  matchedProducts: Product[];
  faqTopic?: FAQTopic;
  language: ChatLanguage;
  targetCategory?: string;
}

export function analyzeUserMessage(
  message: string,
  products: Product[],
  language: ChatLanguage = 'auto'
): MessageAnalysis {
  const text = message.toLowerCase();
  const effectiveLanguage = language === 'auto' ? detectLanguageFromMessage(message) : language;

  // Detect user preferences
  const gender = detectGender(text);
  const bodyShape = detectBodyShape(text);
  const stylePreference = detectStyleTags(text);
  const size = detectSize(text);
  const budgetRange = detectBudget(text);
  const category = detectCategory(text);
  const faqTopic = detectFaq(text);

  const preferences: UserPreferences = {
    gender,
    bodyShape,
    stylePreference: stylePreference.length ? stylePreference : undefined,
    size,
    budgetRange,
  };

  // Detect Intent
  const intent = detectIntent(text, category, faqTopic);

  // Check if it's a watch request
  const watchKeywords = ['ساعة', 'ساعه', 'ساعات', 'watch', 'watches'];
  const isWatchRequest = containsAny(text, watchKeywords);

  // Filter & Score Products (only if purchase intent)
  let matchedProducts: Product[] = [];
  if (intent === 'purchase') {
    let filtered = products;
    if (gender) filtered = filtered.filter((p) => p.gender === gender);

    // If watch request, force accessories category or filter by watch
    if (isWatchRequest) {
      filtered = filtered.filter(p => isAccessoryCategory(p.mainCategory) || isWatchProduct(p));
    } else if (category) {
      filtered = filtered.filter((p) => p.mainCategory === category);
    }

    // Score and sort
    matchedProducts = scoreProducts(filtered, preferences, category, isWatchRequest);
  }

  return {
    intent,
    preferences,
    matchedProducts,
    faqTopic,
    language: effectiveLanguage,
    targetCategory: category
  };
}

// --- Main Assistant Reply Function ----------------------------------------

interface ChatReplyOptions {
  language?: ChatLanguage;
}

export function getAssistantReply(
  message: string,
  products: Product[],
  options?: ChatReplyOptions
): AssistantReply {
  const analysis = analyzeUserMessage(message, products, options?.language);
  const { intent, preferences, matchedProducts, faqTopic, language: effectiveLanguage } = analysis;
  const userTone = detectUserTone(message);

  // Handle FAQ
  if (intent === 'faq' && faqTopic) {
    const faqAnswer = getFaqAnswer(faqTopic);
    return {
      message: faqAnswer,
      suggestedProducts: [],
      detectedPreferences: preferences,
      faqAnswer,
      language: 'mixed',
      reason: 'faq',
    };
  }

  // Handle Purchase Intent
  if (intent === 'purchase') {
    const suggestedProducts = matchedProducts.slice(0, 5);

    // If no products found after filtering
    if (suggestedProducts.length === 0) {
      const tryVerb = userTone === 'female' ? 'جربي' : 'جرّب';
      const msg = effectiveLanguage === 'en'
        ? "I couldn't find any products matching your exact request right now. Try different keywords or check back later!"
        : `للأسف مش لاقي منتجات بالمواصفات دي دلوقتي. ${tryVerb} تغيري البحث شوية!`;

      return {
        message: msg,
        suggestedProducts: [],
        detectedPreferences: preferences,
        language: 'mixed',
        reason: 'not-available',
      };
    }

    // Construct Reply for Purchase
    let reply = '';

    // Greeting
    if (effectiveLanguage === 'en') {
      reply += 'Great! Here are some suggestions for you 👇\n\n';
    } else {
      reply += 'حلو جدًا! دي ترشيحاتي ليكي 👇\n\n';
    }

    // Context
    const understood: string[] = [];
    if (preferences.gender) understood.push(`${preferences.gender === 'men' ? 'رجالي' : 'حريمي'}`);
    if (detectCategory(message)) understood.push(detectCategory(message)!);
    if (preferences.stylePreference && preferences.stylePreference.length > 0) {
      understood.push(preferences.stylePreference.map(translateStyleTag).join(' + '));
    }

    if (understood.length > 0) {
      if (effectiveLanguage === 'en') {
        reply += `Looking for: **${understood.join(' ')}**\n`;
      } else {
        reply += `بتدوري على: **${understood.join(' ')}**\n`;
      }
    }

    return {
      message: reply,
      suggestedProducts,
      detectedPreferences: preferences,
      language: 'mixed',
      reason: 'purchase',
    };
  }

  // Handle General / Fallback
  const helpVerb = userTone === 'female' ? 'أساعدك' : 'أساعدك';
  const tellVerb = userTone === 'female' ? 'قولي' : 'قول';
  const reply = effectiveLanguage === 'en'
    ? 'Hello! I can help you find the perfect outfit. Tell me what you are looking for, e.g., "Evening dress for pear body shape".'
    : `أهلاً بيك! أنا هنا عشان ${helpVerb} تلاقي الطقم المناسب. ${tellVerb} لي بتدور على إيه، مثلاً "فستان سواريه لجسم كمثري".`;

  return {
    message: reply,
    suggestedProducts: [],
    detectedPreferences: preferences,
    language: 'mixed',
    reason: 'general',
  };
}
