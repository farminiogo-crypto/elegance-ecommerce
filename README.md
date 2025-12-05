# ÉLÉGANCE E-Commerce Platform

Premium fashion e-commerce platform with AI-powered styling assistant and comprehensive admin dashboard.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Setup database
npx prisma migrate dev
npx prisma db seed

# 3. Configure environment variables
# Create .env file with:
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=your_api_key_here  # Optional for AI features
ADMIN_EMAIL=admin@elegance.com
ADMIN_PASSWORD=admin123

# 4. Run development server
npm run dev
```

Visit: **http://localhost:3000**

---

## 🌟 Features

### 🛍️ Customer Features
- **Smart Product Catalog**: Browse premium fashion items with advanced filtering
- **AI Fit Assistant**: Personalized recommendations based on body shape, style, budget
- **Bilingual Chat Bot**: Egyptian Arabic & English support with dual modes:
  - 🤖 **AI Mode**: Powered by Google Gemini for conversational styling advice
  - 📋 **Rules Mode**: Fast, local rule-based product matching
- **Dark Mode**: Full theme support across all pages
- **Responsive Design**: Mobile-first, works on all devices

### 🔐 Admin Dashboard
- **Secure Authentication**: Middleware-protected routes with HTTP-only cookies
- **Product Management**: Full CRUD operations with image upload
- **Category Management**: Dynamic category creation and organization
- **Collection Management**: Seasonal collections and capsule wardrobes
- **Real-time Updates**: Changes reflect immediately on frontend

---

## 📁 Project Structure

```
elegance-ecommerce/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── admin/             # Admin dashboard pages
│   │   ├── api/               # API routes
│   │   │   ├── admin/         # Admin APIs (login, upload)
│   │   │   ├── ai-stylist/    # Gemini AI integration
│   │   │   ├── categories/    # Categories CRUD
│   │   │   ├── collections/   # Collections CRUD
│   │   │   └── products/      # Products CRUD
│   │   ├── shop/              # Product catalog
│   │   └── fit-assistant/     # Recommendation wizard
│   ├── components/            # React components
│   │   ├── admin/            # Admin UI components
│   │   ├── chat/             # Chat widget
│   │   ├── fitAssistant/     # Fit wizard
│   │   └── product/          # Product cards & grids
│   ├── context/              # React Context (Theme, Products, Cart)
│   ├── features/             # Business logic
│   │   ├── chat/             # chatEngine.ts (rule-based)
│   │   └── fitAssistant/     # recommendationEngine.ts
│   ├── types/                # TypeScript definitions
│   └── middleware.ts         # Route protection
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Initial data
├── public/
│   ├── images/products/      # Product images
│   └── uploads/              # Admin-uploaded images
└── docs/
    └── QA-TESTING-GUIDE.md   # Comprehensive testing guide
```

---

## 🔑 Admin Access

**Login URL**: http://localhost:3000/admin/login

**Default Credentials**:
- Email: `admin@elegance.com`
- Password: `admin123`

**Admin Features**:
1. **Dashboard**: `/admin` - Overview with quick links
2. **Products**: `/admin/products` - List, create, edit, delete products
3. **Categories**: `/admin/categories` - Manage product categories
4. **Collections**: `/admin/collections` - Create seasonal collections

---

## 🤖 AI Integration

### Gemini API Setup

```env
GEMINI_API_KEY=your_actual_api_key_here
```

**Get API Key**: https://makersuite.google.com/app/apikey

### AI Features
- **Chat Widget**: Provides conversational styling advice
- **Fit Assistant**: Generates "Stylist Notes" explaining product recommendations

### Fallback Behavior
- App works **WITHOUT** API key (uses rule-based engines)
- If Gemini fails: Shows fallback message, continues with rules
- No runtime errors or crashes

---

## 🛠️ Available Scripts

```bash
# Development
npm run dev          # Start dev server (localhost:3000)

# Production
npm run build        # Build optimized production bundle
npm start            # Run production server

# Database
npx prisma migrate dev    # Run migrations
npx prisma db seed        # Seed initial data
npx prisma studio         # Open database GUI

# Quality
npm run lint         # ESLint check
```

---

## 🧪 Testing

See **[docs/QA-TESTING-GUIDE.md](./docs/QA-TESTING-GUIDE.md)** for comprehensive testing instructions.

### Quick Test Scenarios

**Chat Widget**:
```
"عايزة فستان سواريه بسيط لجسم كمثري بميزانية 2000 جنيه"
```

**Fit Assistant**:
- Gender: Women
- Body Shape: Pear
- Style: Evening Classic
- Budget: 2000 EGP

**Admin**:
1. Login at `/admin/login`
2. Create new category "Sportswear"
3. Add product with image upload
4. Verify on `/shop`

---

## 🎨 Design System

### Colors
- **Primary**: `#B8956A` (Accent Gold)
- **Background**: `#FAFAF9` (Light) / `#1A1A1A` (Dark)
- **Text**: `#1A1A1A` (Light) / `#E5E5E5` (Dark)

### Typography
- **Display**: Playfair Display (Headings)
- **Body**: Inter (Text)

### Spacing
- Base unit: `8px`
- Scale: `4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px`

---

## 📦 Dependencies

### Core
- **Next.js** 14.2.5 - React framework
- **React** 18.3.1 - UI library
- **TypeScript** 5.6.0 - Type safety

### Database
- **Prisma** 6.19.0 - ORM
- **SQLite** - Embedded database

### AI
- **@google/generative-ai** 0.21.0 - Gemini SDK

---

## 🔒 Security

- Admin routes protected by middleware
- HTTP-only cookies for session management
- No credentials in frontend code
- Input validation on all forms
- SQL injection protection via Prisma ORM

---

## 🌍 Localization

- **Primary**: Egyptian Arabic (`'ar'`)
- **Secondary**: English (`'en'`)
- **Auto-detection**: Based on user input in chat
- **UI**: Bilingual labels throughout

---

## 📄 License

Private - ÉLÉGANCE Brand

---

## 🤝 Support

For issues or questions:
- Check **[QA Testing Guide](./docs/QA-TESTING-GUIDE.md)**
- Review **[Walkthrough](./walkthrough.md)**
- Inspect browser console for errors

---

**Version**: 2.0.0  
**Last Updated**: 2025-12-03  
**Status**: ✅ Production Ready
