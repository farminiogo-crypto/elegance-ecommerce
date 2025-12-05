'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './ChatWidget.module.css';
import { useAdminProducts } from '../../context/AdminProductsContext';
import { getAssistantReply, analyzeUserMessage, type ChatLanguage } from '../../features/chat/chatEngine';
import type { ChatMessage } from '../../types/assistant';
import type { Product } from '../../types/product';

function createId() {
  return Math.random().toString(36).slice(2);
}

// Quick suggestion chips
const QUICK_CHIPS = [
  'إرشحلي طقم فورمال رجالي',
  'عايزة فستان سواريه بسيط',
  'What suits pear body shape?',
  'Help me pick my size',
];

interface AssistantMessageData extends ChatMessage {
  suggestedProducts?: Product[];
  isTyping?: boolean;
  reason?: 'purchase' | 'faq' | 'general' | 'not-available';
}

const INITIAL_WELCOME_MESSAGE: AssistantMessageData = {
  id: 'welcome',
  role: 'assistant',
  content:
    'أهلاً بيك في ÉLÉGANCE 👋\n\nأنا مساعدك الشخصي، اسألني عن أي قطعة كلاسيكية تحبها!',
  createdAt: new Date().toISOString(),
};

const LANGUAGE_PROMPT_MESSAGE: AssistantMessageData = {
  id: 'lang-prompt',
  role: 'assistant',
  content:
    'مرحبًا 👋 أنا مساعد ÉLÉGANCE.\n' +
    'تحب نكمّل بالعربي ولا بالإنجليزي؟\n\n' +
    'Hello! Would you like to chat in Arabic or in English?',
  createdAt: new Date().toISOString(),
};

type ChatMode = 'rule-based' | 'ai-stylist';

export default function ChatWidget() {
  // Get all products (base + admin) from context
  const { allProducts: products } = useAdminProducts();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [chatMode, setChatMode] = useState<ChatMode>('ai-stylist');
  const [language, setLanguage] = useState<ChatLanguage>('auto');
  const [showLanguageChips, setShowLanguageChips] = useState(true);
  const [messages, setMessages] = useState<AssistantMessageData[]>([INITIAL_WELCOME_MESSAGE]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const LANGUAGE_KEY = 'elegance-chat-language';
  const CHAT_MODE_KEY = 'elegance-chat-mode';

  // Load chat mode from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedMode = window.localStorage.getItem(CHAT_MODE_KEY) as ChatMode | null;
    if (savedMode === 'rule-based' || savedMode === 'ai-stylist') {
      setChatMode(savedMode);
    }
  }, []);

  // Save chat mode to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(CHAT_MODE_KEY, chatMode);
  }, [chatMode]);

  // Load language preference from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(LANGUAGE_KEY) as ChatLanguage | null;
    if (saved === 'ar' || saved === 'en' || saved === 'auto') {
      setLanguage(saved);
      setShowLanguageChips(false); // Hide chips if preference already set
    } else {
      // No preference set - show language prompt
      setMessages([LANGUAGE_PROMPT_MESSAGE]);
      setShowLanguageChips(true);
    }
  }, []);

  // Save language preference to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LANGUAGE_KEY, language);
  }, [language]);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('elegance-chat-history');
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages);
        setMessages(parsed);
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    }
  }, []);

  // Save chat history to localStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('elegance-chat-history', JSON.stringify(messages));
    }
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLanguageChoice = (lang: ChatLanguage) => {
    setLanguage(lang);
    setShowLanguageChips(false);

    // Add confirmation message
    const confirmMessage: AssistantMessageData = {
      id: `lang-confirm-${Date.now()}`,
      role: 'assistant',
      content:
        lang === 'ar'
          ? 'تمام، هنتكلم بالعربي مع شوية إنجليزي بسيط وقت الحاجة ✨'
          : lang === 'en'
            ? 'Great, I will answer mainly in English with some Arabic notes if helpful ✨'
            : 'Perfect, I will auto-detect and mix Arabic and English when useful ✨',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, confirmMessage]);
  };

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    // Add user message
    const userMsg: AssistantMessageData = {
      id: createId(),
      role: 'user',
      content: messageText,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Show typing indicator
    const typingMsg: AssistantMessageData = {
      id: 'typing',
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      isTyping: true,
    };

    setMessages((prev) => [...prev, typingMsg]);

    // Helper to get products snapshot for AI context
    const getProductsSnapshot = () => {
      return products.slice(0, 10).map(p => ({
        name: p.name,
        price: p.price,
        mainCategory: p.mainCategory,
        gender: p.gender,
        styleTags: p.styleTags
      }));
    };

    // Helper to create assistant message
    const createAssistantMessage = (content: string, suggestedProducts?: Product[], reason?: 'purchase' | 'faq' | 'general' | 'not-available'): AssistantMessageData => ({
      id: createId(),
      role: 'assistant',
      content,
      createdAt: new Date().toISOString(),
      suggestedProducts,
      reason,
    });

    if (chatMode === 'ai-stylist') {
      // AI STYLIST MODE - Call Gemini API with strict payload
      try {
        console.log('🤖 AI Mode: Analyzing message...');

        // 1. Analyze message locally first
        const analysis = analyzeUserMessage(messageText, products, language === 'auto' ? 'auto' : language);
        const { intent, matchedProducts, preferences, language: detectedLang } = analysis;

        // 2. Prepare strict payload
        const payload = {
          message: messageText,
          intent,
          language: detectedLang,
          filters: preferences,
          selectedProducts: matchedProducts.slice(0, 10).map(p => ({
            id: p.id,
            name: p.name,
            gender: p.gender,
            mainCategory: p.mainCategory,
            styleTags: p.styleTags,
            priceEgp: p.price,
            collectionName: p.collection || undefined
          }))
        };

        console.log('🤖 AI Mode: Calling /api/ai-stylist with intent:', intent);

        const response = await fetch('/api/ai-stylist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        // Check for specific error status codes
        if (response.status === 503) {
          console.warn('⚠️ AI service unavailable (503), using fallback');
          throw new Error('AI service unavailable');
        }

        if (!response.ok || data.error) {
          console.warn('⚠️ AI request failed:', response.status, data.error);
          throw new Error(data.error || 'API request failed');
        }

        // Validate AI response
        if (!data.reply || data.reply.trim().length === 0) {
          console.warn('⚠️ Empty AI response, using fallback');
          throw new Error('Empty AI response');
        }

        console.log('✅ AI response received:', data.reply.substring(0, 50) + '...');

        // 3. Determine if we should show product cards
        // Only show cards if intent is 'purchase' AND we have matched products
        const showCards = intent === 'purchase' && matchedProducts.length > 0;
        const finalSuggestedProducts = showCards ? matchedProducts.slice(0, 5) : [];

        // Create message with AI text
        const assistantMsg = createAssistantMessage(data.reply, finalSuggestedProducts, intent === 'purchase' ? 'purchase' : 'general');
        setMessages((prev) => [...prev.filter((m) => m.id !== 'typing'), assistantMsg]);

      } catch (error: any) {
        console.warn('🔄 AI failed, using rule-based fallback:', error.message);

        // Fallback to rule-based
        const fallbackNotice = language === 'en'
          ? '(Using backup assistant)\n\n'
          : '(هستخدم المساعد الداخلي مؤقتًا)\n\n';

        setTimeout(() => {
          const reply = getAssistantReply(messageText, products, { language });
          const assistantMsg = createAssistantMessage(
            fallbackNotice + reply.message,
            reply.suggestedProducts,
            reply.reason
          );
          setMessages((prev) => [...prev.filter((m) => m.id !== 'typing'), assistantMsg]);
        }, 300);
      }
    } else {
      // RULE-BASED MODE - Use local engine
      const delay = 400 + Math.random() * 300;

      setTimeout(() => {
        const reply = getAssistantReply(messageText, products, { language });
        const assistantMsg = createAssistantMessage(reply.message, reply.suggestedProducts, reply.reason);
        setMessages((prev) => [...prev.filter((m) => m.id !== 'typing'), assistantMsg]);
      }, delay);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChipClick = (chipText: string) => {
    setInput(chipText);
    handleSend(chipText);
  };

  const clearChat = () => {
    setMessages([INITIAL_WELCOME_MESSAGE]);
    localStorage.removeItem('elegance-chat-history');
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        className={styles.fab}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Open ÉLÉGANCE Chat"
      >
        <div className={styles.fabIcon}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div className={styles.fabContent}>
          <div className={styles.fabLabel}>ÉLÉGANCE Chat</div>
          <div className={styles.fabSubLabel}>Ask your stylist</div>
        </div>
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className={styles.panel}>
          {/* Header */}
          <header className={styles.header}>
            <div className={styles.headerLeft}>
              <div className={styles.brand}>ÉLÉGANCE</div>
              <div className={styles.subtitle}>
                <div className={styles.modeToggle}>
                  <button
                    className={`${styles.modeBtn} ${chatMode === 'ai-stylist' ? styles.active : ''}`}
                    onClick={() => setChatMode('ai-stylist')}
                    title="AI-powered stylist"
                  >
                    🤖 AI
                  </button>
                  <button
                    className={`${styles.modeBtn} ${chatMode === 'rule-based' ? styles.active : ''}`}
                    onClick={() => setChatMode('rule-based')}
                    title="Rule-based assistant"
                  >
                    📋 Rules
                  </button>
                </div>
              </div>
            </div>
            <div className={styles.headerRight}>
              <div className={styles.status}>
                <span className={styles.statusDot} />
                <span>Online</span>
              </div>
              <button
                className={styles.clearBtn}
                onClick={clearChat}
                aria-label="Clear chat history"
                title="Clear chat"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
              <button
                className={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          {/* Messages Area */}
          <div className={styles.messagesArea}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === 'user' ? styles.messageUser : styles.messageAssistant
                }
              >
                {msg.role === 'assistant' && (
                  <div className={styles.avatar}>É</div>
                )}
                <div className={styles.messageBubble}>
                  {msg.isTyping ? (
                    <div className={styles.typingIndicator}>
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <>
                      <p className={styles.messageText}>{msg.content}</p>

                      {/* Product Suggestions Carousel */}
                      {msg.suggestedProducts && msg.suggestedProducts.length > 0 && msg.reason === 'purchase' && (
                        <div className={styles.suggestionsRow}>
                          {msg.suggestedProducts.map((product) => (
                            <Link
                              key={product.id}
                              href={`/shop/${product.id}`}
                              className={styles.suggestionCard}
                            >
                              <div className={styles.suggestionImage}>
                                <Image
                                  src={product.imageUrl}
                                  alt={product.name}
                                  width={200}
                                  height={250}
                                  className={styles.suggestionImg}
                                />
                              </div>
                              <div className={styles.suggestionInfo}>
                                <div className={styles.suggestionName}>
                                  {product.name}
                                </div>
                                <div className={styles.suggestionPrice}>
                                  {product.price} {product.currency}
                                </div>
                                {product.styleTags && product.styleTags[0] && (
                                  <div className={styles.suggestionTag}>
                                    {product.styleTags[0].replace(/-/g, ' ')}
                                  </div>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className={styles.messageTime}>
                  {msg.role === 'assistant' ? 'Stylist' : 'You'}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Language Selection Chips - shown on first use */}
          {showLanguageChips && (
            <div className={styles.langChips}>
              <button onClick={() => handleLanguageChoice('ar')}>
                العربية
              </button>
              <button onClick={() => handleLanguageChoice('en')}>
                English
              </button>
              <button onClick={() => handleLanguageChoice('auto')}>
                Auto
              </button>
            </div>
          )}

          {/* Quick Suggestion Chips */}
          <div className={styles.quickChips}>
            {QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className={styles.chip}
                onClick={() => handleChipClick(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Row */}
          <form
            className={styles.inputRow}
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب سؤالك هنا... (اضغط Enter للإرسال)"
              className={styles.input}
              rows={1}
            />
            <button
              type="submit"
              className={styles.sendBtn}
              disabled={!input.trim()}
              aria-label="Send message"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
