# AI Career Compass Widget - User Guide

## Overview

The **AI Career Compass** is a floating widget that provides AI-powered career guidance to users on the iCourse platform. It uses Google Gemini AI to generate personalized learning paths based on users' career goals.

---

## Features

### 1. **Floating Action Button (FAB)**
- Located in the bottom-right corner of every page
- Eye-catching gradient design (green to yellow)
- Lightbulb icon that animates on hover
- Accessible and mobile-responsive

### 2. **Glassmorphism Card**
- Beautiful frosted glass effect
- Smooth slide-up animation
- Gradient header with close button
- Clean, modern design

### 3. **AI-Powered Recommendations**
- Integrates with Google Gemini Flash model
- Analyzes user's career goal
- Generates 3-step learning path
- Only recommends from available courses
- Provides clickable course links

### 4. **Demo Mode**
- Works without API key (uses keyword matching)
- Perfect for testing and development
- Provides realistic sample responses

---

## Setup Instructions

### Step 1: Get Your Gemini API Key

1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### Step 2: Add API Key to Environment

Open `frontend/.env.local` and replace the placeholder:

```bash
GEMINI_API_KEY=your-actual-api-key-here
```

### Step 3: Restart the Frontend Server

```bash
cd frontend
npm run dev
```

---

## How It Works

### User Flow:
1. User clicks the floating lightbulb button
2. Card expands with input field
3. User types their career goal (e.g., "I want to become a Data Analyst")
4. User clicks "Generate Roadmap"
5. AI analyzes the goal and creates a 3-step learning path
6. Results display with clickable course links

### Technical Flow:
1. Frontend (`AICareerCompass.tsx`) captures user input
2. Sends POST request to `/api/ai-compass`
3. Backend API route calls Google Gemini API
4. AI generates response following system instructions
5. Response formatted as HTML with course links
6. Frontend displays the roadmap

---

## Customizing Available Courses

Edit the course list in `frontend/app/api/ai-compass/route.ts`:

```typescript
const AVAILABLE_COURSES = [
  { id: 1, title: 'Python for Beginners', url: '/courses/python-intro' },
  { id: 2, title: 'Advanced Data Analysis with Pandas', url: '/courses/pandas' },
  // Add more courses here
]
```

**Important**: The AI only recommends courses from this list!

---

## Demo Mode Examples

Without an API key, the widget uses intelligent keyword matching:

- **"I want to become a Data Analyst"** → Python, Pandas, Marketing
- **"I want to learn design"** → Graphic Design, Marketing, Web Dev
- **"I want to be a web developer"** → Python, Full Stack Web Dev, Design

---

## Styling & Customization

### Colors:
The widget uses your existing Tailwind color tokens:
- `primary-green` - Main color for accents
- `accent-yellow` - Secondary gradient color
- Clean gray scale for text

### Mobile Responsive:
- Card width: `max-w-md` (adapts to screen)
- Bottom padding ensures FAB doesn't overlap content
- Smooth animations work on all devices

### Positioning:
Modify in `AICareerCompass.tsx`:
```tsx
className="fixed bottom-6 right-6 z-50"
```

---

## API Configuration

### Gemini API Settings:
- Model: `gemini-1.5-flash` (fast and cost-effective)
- Temperature: `0.7` (balanced creativity)
- Max Tokens: `500` (concise responses)

### System Instructions:
The AI is instructed to:
- Act as an academic counselor for iCourse
- Only recommend available courses
- Create 3-step learning paths
- Be encouraging and professional
- Format responses as HTML lists

---

## Testing

### Test with Demo Mode:
1. Don't add API key
2. Try different career goals:
   - "I want to become a data scientist"
   - "I want to learn graphic design"
   - "I want to be a full stack developer"

### Test with Real API:
1. Add your Gemini API key
2. Test the same inputs
3. Compare AI-generated vs demo responses

---

## Troubleshooting

### Widget doesn't appear:
- Check that `AICareerCompass` is imported in `layout.tsx`
- Ensure z-index isn't being overridden
- Clear browser cache

### "Failed to fetch" error:
- Verify API key is correct in `.env.local`
- Restart the dev server after adding API key
- Check browser console for detailed errors

### API quota exceeded:
- Gemini has daily free tier limits
- Consider implementing rate limiting
- Monitor usage at: https://aistudio.google.com

---

## Future Enhancements

Consider adding:
- User authentication to save roadmaps
- Progress tracking for recommended courses
- More detailed course descriptions in responses
- Export roadmap as PDF
- Share roadmap feature
- Analytics on popular career goals

---

## Files Created

1. **`frontend/components/AICareerCompass.tsx`** - Main widget component
2. **`frontend/app/api/ai-compass/route.ts`** - API route for Gemini integration
3. **`frontend/.env.local`** - Added GEMINI_API_KEY variable

## Modified Files

1. **`frontend/app/layout.tsx`** - Added widget to global layout

---

**Ready to use!** The widget will appear on all pages automatically. 🚀
