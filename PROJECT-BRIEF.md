# iCourse Platform - Complete Project Brief for Gemini CLI

## 🎯 Project Overview
Build a scalable online course selling platform for the Nigerian market.

**Tech Stack:**
- Frontend: Next.js 14 (TypeScript, Tailwind CSS, App Router)
- Backend: Node.js + Express
- Database: Supabase (PostgreSQL)
- Payments: Paystack
- Email: Resend
- Data Backup: Google Sheets API (with queue system)
- Hosting: Vercel (frontend) + Render (backend)

---

## 📁 Project Structure to Create

```
icourse-platform/
├── backend/
│   ├── routes/
│   │   ├── courses.js
│   │   ├── checkout.js
│   │   ├── webhooks.js
│   │   └── user.js
│   ├── lib/
│   │   ├── supabase.js
│   │   ├── paystack.js
│   │   ├── googleSheets.js
│   │   ├── resend.js
│   │   └── cache.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── rateLimiter.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx (homepage)
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── courses/
│   │   │   └── [slug]/page.tsx
│   │   ├── checkout/
│   │   │   └── [courseId]/page.tsx
│   │   ├── checkout-success/
│   │   │   └── page.tsx
│   │   └── my-courses/
│   │       └── page.tsx
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── CourseCard.tsx
│   │   ├── CheckoutForm.tsx
│   │   ├── WhatsAppButton.tsx
│   │   └── AdsTracker.tsx
│   ├── lib/
│   │   ├── supabase-client.ts
│   │   └── api.ts
│   ├── package.json
│   └── .env.local.example
│
├── PROJECT-BRIEF.md (this file)
└── README.md
```

---

## 🗄️ Database Schema (Prisma)

Create `backend/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(uuid()) @db.Uuid
  email         String   @unique
  first_name    String?
  phone         String?
  role          String   @default("customer")
  referral_code String?  @unique
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  orders        Order[]
  
  @@index([email])
  @@index([created_at])
  @@map("users")
}

model Course {
  id            String   @id @default(uuid()) @db.Uuid
  slug          String   @unique
  title         String
  price         Decimal  @db.Decimal(10, 2)
  description   String   @db.Text
  thumbnail_url String?
  video_urls    String[]
  active        Boolean  @default(true)
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  @@index([slug])
  @@index([active])
  @@index([created_at])
  @@map("courses")
}

model Order {
  id               String   @id @default(uuid()) @db.Uuid
  user_id          String   @db.Uuid
  course_ids       String[] @db.Uuid
  amount_paid      Decimal  @db.Decimal(10, 2)
  payment_provider String   @default("paystack")
  provider_txn_id  String?  @unique
  status           String   @default("pending")
  synced_to_sheets Boolean  @default(false)
  created_at       DateTime @default(now())
  updated_at       DateTime @updatedAt
  user             User     @relation(fields: [user_id], references: [id])
  sheetsSync       SheetsSync[]
  
  @@index([user_id])
  @@index([status])
  @@index([provider_txn_id])
  @@index([synced_to_sheets])
  @@index([created_at])
  @@map("orders")
}

model SheetsSync {
  id            String   @id @default(uuid()) @db.Uuid
  order_id      String   @db.Uuid
  synced_at     DateTime @default(now())
  status        String
  error_message String?
  order         Order    @relation(fields: [order_id], references: [id])
  
  @@index([order_id])
  @@index([status])
  @@map("sheets_sync_log")
}
```

---

## 🔧 Backend API Routes

### 1. Course Routes (`backend/routes/courses.js`)
```javascript
// GET /api/courses - List all active courses
// GET /api/courses/:slug - Get single course
// POST /api/courses - Create course (admin only)
```

**Implementation Requirements:**
- Return only active courses for public listing
- Include pagination (limit 20 per page)
- Sort by created_at DESC

### 2. Checkout Route (`backend/routes/checkout.js`)
```javascript
// POST /api/checkout
// Body: { courseId, firstName, email, phone }
```

**Must Do:**
1. Validate course exists and is active
2. Check if user exists by email (if not, create)
3. Create order with status "pending"
4. Initialize Paystack payment
5. Queue Google Sheets sync (non-blocking)
6. Return { orderId, authorizationUrl, accessCode }

### 3. Webhook Route (`backend/routes/webhooks.js`)
```javascript
// POST /webhooks/paystack
```

**Critical Requirements:**
- Verify webhook signature (x-paystack-signature header)
- Respond within 10 seconds to avoid retries
- Check idempotency (prevent duplicate processing)
- Update order status to "paid"
- Process in background: create Supabase auth, send email, update sheets
- Log all webhook events

### 4. User Routes (`backend/routes/user.js`)
```javascript
// GET /api/user/courses (requires authentication)
```

**Requirements:**
- Validate Supabase JWT token
- Return courses purchased by authenticated user
- Include video URLs with access check

---

## 🎨 Frontend Pages

### 1. Homepage (`frontend/app/page.tsx`)

**Layout:**
- Header (sticky): Logo, "Courses", "My Courses", "Login" button
- Hero section: "Learn Skills That Pay" + search bar
- Course grid: 4 columns (desktop), 2 (tablet), 1 (mobile)
- Footer
- WhatsApp float button (bottom-right)

**Data Fetching:**
```typescript
const courses = await fetch('http://localhost:5000/api/courses');
```

**Styling:**
- Background: gradient from green-light to white
- Course cards: white, border, rounded-xl, hover lift effect
- Search bar: 56px height, white, shadow-lg

### 2. Course Detail (`frontend/app/courses/[slug]/page.tsx`)

**Layout:**
- Large thumbnail/video preview (left)
- Sticky buy card (right): title, price, "What You'll Learn", "Buy Now" button
- Full description below
- WhatsApp float button

**Buy Button Action:**
```typescript
onClick={() => router.push(`/checkout/${course.id}`)}
```

### 3. Checkout Page (`frontend/app/checkout/[courseId]/page.tsx`)

**Form Fields:**
- First Name (required)
- Email (required)
- Phone (optional)

**On Submit:**
```typescript
const response = await fetch('/api/checkout', {
  method: 'POST',
  body: JSON.stringify({ courseId, firstName, email, phone })
});
const { authorizationUrl } = await response.json();
window.location.href = authorizationUrl; // Redirect to Paystack
```

**Styling:**
- Minimal header (logo only)
- Centered form, max-width 448px
- Course summary card above form
- Green "Pay with Paystack" button

### 4. Success Page (`frontend/app/checkout-success/page.tsx`)

**Layout:**
- Animated checkmark (bouncing)
- "Payment Successful!" heading
- Email notice card
- "Access Course Now" button
- Divider
- "Join WhatsApp Community" card with button

**WhatsApp Button:**
```typescript
<a href={process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_LINK} 
   target="_blank" 
   className="bg-[#25D366] text-white">
  Join WhatsApp Group
</a>
```

### 5. My Courses (`frontend/app/my-courses/page.tsx`)

**Requirements:**
- Check Supabase authentication
- Fetch user's courses from `/api/user/courses`
- Display purchased courses in grid
- "Access Course" button for each

---

## 🔐 Environment Variables

### Backend `.env`
```bash
DATABASE_URL=postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

PAYSTACK_SECRET_KEY=sk_test_xxxxx
PAYSTACK_PUBLIC_KEY=pk_test_xxxxx
PAYSTACK_WEBHOOK_SECRET=your-webhook-secret

GOOGLE_SHEETS_SPREADSHEET_ID=1ABCdefGHIjklMNOpqrSTUvwxYZ
GOOGLE_SHEETS_CREDENTIALS={"type":"service_account",...}

RESEND_API_KEY=re_xxxxx

WHATSAPP_SUPPORT_NUMBER=+2348012345678

PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env.local`
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_xxxxx
NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER=+2348012345678
NEXT_PUBLIC_WHATSAPP_COMMUNITY_LINK=https://chat.whatsapp.com/XXXXXXX
```

---

## 🎨 Design System

### Colors
```css
--primary-green: #10B981;
--primary-green-hover: #059669;
--primary-green-light: #D1FAE5;
--gray-50: #F9FAFB;
--gray-900: #111827;
--whatsapp: #25D366;
```

### Typography
- Font: Inter, sans-serif
- Heading: 36-48px, bold
- Body: 16px, normal
- Button: 16px, semibold

### Components
- Border radius: 12px (rounded-xl)
- Shadows: shadow-lg, shadow-xl
- Transitions: 300ms ease
- Hover: -translate-y-2 (lift effect)

---

## 🚀 Implementation Order

**Phase 1: Backend Foundation**
1. Set up Express server (`server.js`)
2. Create Prisma schema and migrate
3. Build course routes (GET /api/courses)
4. Build checkout route with Paystack
5. Build webhook handler with queue

**Phase 2: Frontend Pages**
6. Homepage with course grid
7. Course detail page
8. Checkout form with Paystack popup
9. Success page with WhatsApp button
10. WhatsApp float button component

**Phase 3: Authentication & Access**
11. User authentication (Supabase)
12. My Courses page
13. Video access control

**Phase 4: Integrations**
14. Google Sheets queue implementation
15. Email receipts (Resend)
16. Ads tracking pixels

---

## 📝 Test Data

### Test Course
```json
{
  "title": "Shoe Making Tutorial",
  "slug": "shoe-making-tutorial",
  "price": 3000,
  "description": "You will learn all kinds of shoe and slippers making",
  "thumbnail_url": "https://placehold.co/600x400/10B981/FFFFFF/png?text=Shoe+Making",
  "video_urls": ["https://example.com/video1.mp4"],
  "active": true
}
```

---

## 🔧 Development Commands

```bash
# Backend setup
cd backend
npm install express cors dotenv @supabase/supabase-js @prisma/client prisma axios googleapis resend
npx prisma generate
npx prisma migrate dev --name init
npm run dev

# Frontend setup
cd frontend
npx create-next-app@latest . --typescript --tailwind --app
npm install @supabase/supabase-js
npm run dev
```

---

## ✅ Success Criteria

MVP is complete when:
- [ ] User can browse courses
- [ ] User can checkout via Paystack
- [ ] Webhook updates order status
- [ ] User receives email after payment
- [ ] User can access purchased courses
- [ ] Every order syncs to Google Sheets
- [ ] WhatsApp buttons work
- [ ] No security vulnerabilities

---

## 🎯 Gemini: Start Building

Please create all files and implement all features described above. Ask for clarifications if needed.