// src/types/assistant.ts

import type {
  BodyShape,
  StyleTag,
  Fit,
  Size,
  Gender,
  Product,
} from './product';

// Budget range for the Fit Assistant / chat parsing.
export interface BudgetRange {
  min?: number;
  max?: number;
  currency?: string; // e.g. 'EGP' – kept flexible
}

// Normalized user preferences model used by the recommendation engine.
export interface UserPreferences {
  // Normalized to 'men' | 'women' in the engine.
  gender?: Gender;
  height?: number; // cm
  weight?: number; // kg
  bodyShape?: BodyShape;
  stylePreference?: StyleTag[];
  fitPreference?: Fit;
  budgetRange?: BudgetRange;
  size?: Size;
}

// Generic chat message structure for the ChatWidget.
export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string; // ISO timestamp string
}

// Response object returned by the local chat engine.
export interface AssistantReply {
  message: string; // Text the assistant will show
  suggestedProducts: Product[]; // 0–5 products
  detectedPreferences?: Partial<UserPreferences>; // What the engine understood
  faqAnswer?: string; // Optional direct FAQ answer (shipping, returns, etc.)
  language?: 'ar' | 'en' | 'mixed';
  reason?: 'purchase' | 'faq' | 'general' | 'not-available';
}
