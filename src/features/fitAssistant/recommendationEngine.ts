/**
 * Fit Assistant – rule-based recommendation engine.
 *
 * The goal is to keep the logic:
 * - 100% local (no API calls)
 * - simple to explain in a graduation presentation
 * - deterministic and easy to tweak
 */

import type { Product, Gender } from '../../types/product';
import type { UserPreferences } from '../../types/assistant';

// --- Helpers --------------------------------------------------------------

/**
 * Normalize raw gender strings into our internal 'men' | 'women' values.
 * This is shared by the Fit Assistant and the Chat Assistant.
 */
export function normalizeGenderInput(raw?: string | null): Gender | undefined {
  if (!raw) return undefined;
  const value = raw.toLowerCase().trim();

  if (
    ['men', 'man', 'male', 'رجالي', 'رجال'].some((g) => value.includes(g))
  ) {
    return 'men';
  }

  if (
    ['women', 'woman', 'female', 'حريمي', 'نسائي', 'نساء', 'سيدات'].some((g) =>
      value.includes(g),
    )
  ) {
    return 'women';
  }

  return undefined;
}

/**
 * Soft filter:
 * - If the filter returns at least one product, we keep the filtered list.
 * - If it would remove everything, we keep the original list as a fallback.
 *
 * This is important so the assistant "almost never" returns an empty result.
 */
function applySoftFilter(
  items: Product[],
  predicate: (product: Product) => boolean,
): Product[] {
  const filtered = items.filter(predicate);
  return filtered.length > 0 ? filtered : items;
}

/**
 * Simple scoring function:
 * - Each matching preference adds a few points.
 * - Higher score = higher priority in the recommendation list.
 */
function computeScore(
  product: Product,
  preferences: UserPreferences,
): number {
  let score = 0;

  if (
    preferences.bodyShape &&
    product.recommendedFor.includes(preferences.bodyShape)
  ) {
    score += 4;
  }

  if (preferences.stylePreference && preferences.stylePreference.length > 0) {
    const matches = product.styleTags.filter((tag) =>
      preferences.stylePreference!.includes(tag),
    );
    score += matches.length * 3; // more style matches = higher score
  }

  if (preferences.size && product.sizes.includes(preferences.size)) {
    score += 2;
  }

  if (preferences.fitPreference && product.fit === preferences.fitPreference) {
    score += 2;
  }

  if (preferences.budgetRange) {
    const { min, max } = preferences.budgetRange;

    if (min != null && max != null) {
      if (product.price >= min && product.price <= max) {
        score += 3; // inside the range
      } else if (
        product.price >= min * 0.85 &&
        product.price <= max * 1.15
      ) {
        score += 1; // slightly outside but still reasonable
      }
    } else if (max != null) {
      if (product.price <= max) {
        score += 3;
      } else if (product.price <= max * 1.1) {
        score += 1;
      }
    } else if (min != null) {
      if (product.price >= min) {
        score += 2;
      }
    }
  }

  return score;
}

// --- Main API ------------------------------------------------------------

/**
 * Main recommendation function used by the Fit Assistant wizard and the chat.
 *
 * Steps:
 *  1) Normalize and require gender, then HARD filter by gender.
 *  2) Sequentially "soft filter" by body shape, style, size, and budget.
 *  3) Score each remaining product based on how many preferences it matches.
 *  4) Sort by score (and price as a tie-breaker) and return up to `limit`.
 *  5) Fallback: if somehow empty, return some products for the chosen gender.
 */
export function getRecommendationsByPreferences(
  preferences: UserPreferences,
  products: Product[],
  limit: number,
): Product[] {
  // 1) Gender – required dimension (but with a safe default).
  const normalizedGender: Gender =
    preferences.gender ??
    // If gender is missing, we default to 'women' to avoid empty lists.
    // This can be changed easily if your audience is mainly men.
    'women';

  let working: Product[] = products.filter(
    (p) => p.gender === normalizedGender,
  );

  // 2) Sequential soft filters (never collapse to empty if avoidable).
  if (preferences.bodyShape) {
    working = applySoftFilter(working, (p) =>
      p.recommendedFor.includes(preferences.bodyShape!),
    );
  }

  if (preferences.stylePreference && preferences.stylePreference.length > 0) {
    const styleSet = new Set(preferences.stylePreference);
    working = applySoftFilter(working, (p) =>
      p.styleTags.some((tag) => styleSet.has(tag)),
    );
  }

  if (preferences.size) {
    working = applySoftFilter(working, (p) =>
      p.sizes.includes(preferences.size!),
    );
  }

  if (preferences.budgetRange) {
    const { min, max } = preferences.budgetRange;
    if (min != null || max != null) {
      working = applySoftFilter(working, (p) => {
        if (min != null && p.price < min) return false;
        if (max != null && p.price > max) return false;
        return true;
      });
    }
  }

  // 3) Score + 4) Sort
  const scored = working
    .map((product) => ({
      product,
      score: computeScore(product, preferences),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // Tie-breaker: slightly prefer cheaper items, nice for budgets.
      return a.product.price - b.product.price;
    });

  const maxItems = Math.max(limit, 1);
  const result = scored.map((s) => s.product).slice(0, maxItems);

  // 5) Safety fallback: at least some items for that gender.
  if (result.length === 0) {
    return products
      .filter((p) => p.gender === normalizedGender)
      .slice(0, maxItems);
  }

  return result;
}
