# AI Stylist Testing Guide

Quick reference for testing the AI Stylist integration in Chat Widget and Fit Assistant.

## Setup

### 1. Get API Key
Visit: https://makersuite.google.com/app/apikey

### 2. Add to Environment
Create `.env.local` or add to `.env`:
```bash
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Restart Server
```bash
# Kill existing server (Ctrl+C)
npm run dev
```

## Testing AI Chat Mode

### 1. Open Browser Console (F12)
Look for these logs:
- 🤖 AI Mode: Calling /api/ai-stylist...
- ✅ AI response received: ...
- ⚠️ AI service unavailable (503), using fallback

### 2. Test Messages

#### Purchase Intent (Arabic)
```
عايز طقم سمارت كاجوال رجالي
```
**Expected**: AI styling advice + Product cards

#### FAQ (Arabic)
```
سياسة الاسترجاع عندكم إيه؟
```
**Expected**: AI FAQ answer + NO product cards

#### General Advice (English)
```
What suits a pear body shape?
```
**Expected**: AI styling tips + NO product cards

### 3. Verify Mode Switch
- Click 🤖 AI button → Should use Gemini
- Click 📋 Rules button → Should use local engine
- Toggle back and forth → Both should work

## Testing Fit Assistant AI Notes

### 1. Navigate to Fit Assistant
http://localhost:3000/fit-assistant

### 2. Fill Form
- Gender: Women
- Body Shape: Pear
- Style: Evening Classic
- Budget Max: 2000

### 3. Click "Get recommendations"

### 4. Check for "✨ Stylist Notes" Box
- **With Valid Key**: Box appears with AI-generated styling advice
- **Without Key**: Box hidden or shows fallback message
- **Products**: Should still show regardless of AI status

## Troubleshooting

### AI Always Falls Back to Rules

**Check**:
1. `.env` or `.env.local` has `GEMINI_API_KEY=...`
2. Server restarted after adding key
3. API key is valid (no typos)
4. Browser console shows: "🤖 AI Mode: Calling..."

**Server Logs**:
```bash
# Good
✅ Gemini response received: ...

# Bad
⚠️ GEMINI_API_KEY not found in environment variables
```

### Empty Responses

**Symptoms**: Fallback message appears even with valid key

**Solutions**:
1. Check API key quota/billing
2. Verify network connectivity
3. Check server terminal for errors:
   ```
   ❌ AI Stylist Error: { message: '...', ... }
   ```

### 503 Errors

**Meaning**: API key not configured (expected behavior)

**Solution**: Add `GEMINI_API_KEY` to environment

## Quick Checklist

- [ ] API key added to `.env` or `.env.local`
- [ ] Server restarted (`npm run dev`)
- [ ] Browser console shows AI call logs
- [ ] Chat Widget: 🤖 AI mode shows Gemini responses
- [ ] Chat Widget: 📋 Rules mode still works
- [ ] Fit Assistant: "Stylist Notes" box appears
- [ ] Fallback works when key is removed
- [ ] No errors in browser or server console

## Environment Files

### .env (committed to repo)
```bash
DATABASE_URL="file:./dev.db"
ADMIN_EMAIL=admin@elegance.com
ADMIN_PASSWORD=admin123
```

### .env.local (NOT committed, user creates)
```bash
GEMINI_API_KEY=your_actual_api_key_here
```

**Note**: Next.js automatically loads both files and merges them.

## Success Indicators

✅ **Console Log (Browser)**:
```
🤖 AI Mode: Calling /api/ai-stylist...
✅ AI response received: أهلاً! أنصحك بالنظر...
```

✅ **Terminal (Server)**:
```
🤖 Calling Gemini API...
✅ Gemini response received: أهلاً...
```

✅ **Chat UI**: No "(Using backup assistant)" message appears

✅ **Fit Assistant**: "✨ Stylist Notes" box contains AI-generated content

---

**Last Updated**: 2025-12-03  
**Version**: 2.0.1
