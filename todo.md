# Anti-Gravity Platform — TODO Master File  
Author: Kelvin  
Version: 1.0  
Last Updated: {{AUTO}}

---

# 1. PROJECT INITIALIZATION

## 1.1 Define Vision & Scope
- Finalize target markets (Nigeria, Ghana, Zambia, Cameroon, Kenya, etc.)
- Confirm brand name
- Confirm course types (business, tech, finance, personal development, etc.)
- Confirm monetization strategy (one-time purchase, subscription, bundles)
- Define minimum viable features (MVP)

## 1.2 Create Project Structure
- Create `/backend/`, `/frontend/`, `/design/`, `/docs/`
- Add:
  - `projectbriefantigravity.md`
  - `todo.md`
  - `/docs/api/`
  - `/docs/database/`

## 1.3 Tools Stack Confirmation
- Nodebook LLM
- Anti-Gravity
- Supabase (Primary DB)
- Airtable (Business Ops Dashboard)
- Next.js / React (Frontend)
- Paystack + Flutterwave (Payments)
- Supabase Storage (Videos, files)
- Cloud hosting (Vercel or Railway)

---

# 2. DATABASE & BACKEND (SUPABASE)

## 2.1 Database Setup
Create tables:
- users
- courses
- modules
- lessons
- orders
- payments
- certificates
- instructors
- activity_logs
- error_logs

## 2.2 Authentication
- Email/password
- Google login (optional)
- JWT setup
- Create roles: student, instructor, admin

## 2.3 API Structure
Create backend endpoints for:
- Course creation
- Course listing
- Lesson streaming
- Order processing
- Certificate generation
- Instructor payouts
- Logs & monitoring

## 2.4 Webhook Listeners
- Payment success webhook
- Payment failure webhook
- Refund webhook (optional)
- Append all results to:
  - Supabase logs
  - Airtable logs

---

# 3. AIRTABLE INTEGRATION (ADMIN OPERATIONS)

## 3.1 Create Airtable Base
Tables:
- Leads  
- Orders  
- Payout Logs  
- Issue Tracker  
- System Errors  

## 3.2 API Integration
Actions:
- Push order logs → Airtable  
- Push payout logs → Airtable  
- Push student complaints → Airtable  
- Sync instructor payments  

## 3.3 Sync Logic
- Supabase is the true source of truth  
- Airtable receives daily/real-time copies (for admin operations)

---

# 4. FRONTEND — USER EXPERIENCE

## 4.1 Landing Page
- Hero section
- Features
- Testimonials
- Pricing section
- Country-friendly messaging
- CTA: “Start Learning”

## 4.2 Course Catalog
- Category filters
- Popular courses
- African-focused recommendations
- Search

## 4.3 User Dashboard
- Purchased courses
- Progress tracker
- Certificates
- Bookmarked lessons

## 4.4 Course Player
- Video viewer
- Notes
- Downloads
- Next/previous lesson
- Completion tracking

---

# 5. FRONTEND — ADMIN EXPERIENCE

## 5.1 Admin Dashboard
- Create courses
- Upload lessons
- View sales stats
- Approve instructors
- Manage users
- Resolve complaints

## 5.2 Instructor Dashboard
- Upload videos
- Build course modules
- Track student progress
- View earnings
- Request payout

---

# 6. PAYMENTS & MONETIZATION

## 6.1 Add Paystack Integration
- Initialize payment
- Verify payments
- Store transaction details
- Handle failed payments

## 6.2 Add Flutterwave Integration
- Initialize payment
- Verify payments
- Multi-currency support for African regions

## 6.3 Payout System
- Instructor commissions
- Monthly/weekly payouts
- Airtable payout logs sync
- Payment confirmations  
- Admin approval workflow

---

# 7. AI-POWERED FEATURES

## 7.1 Anti-Gravity Generation Setup
- Prepare prompt input
- Feed architecture from projectbriefantigravity.md
- Define UI structure
- Define backend architecture
- Define Supabase schema
- Define Airtable schema

## 7.2 AI Tutor
- Q&A from course content
- Lesson summarizer
- Topic explainer
- Personalized learning path (optional)

---

# 8. QUALITY ASSURANCE & TESTING

## 8.1 Test User Journey
- Sign up → buy → start course → finish → certificate download

## 8.2 Test Admin Journey
- Upload → publish → get students → check sales

## 8.3 Test Airtable Sync
- Orders appear  
- Issues logged correctly  
- Payout logs update  

## 8.4 Test Payments
- Successful payments  
- Failed payments  
- Duplicate prevention  
- Logging  

---

# 9. DEPLOYMENT

## 9.1 Backend Deployment
- Deploy on Railway
- Add environment variables
- Test API calls

## 9.2 Frontend Deployment
- Deploy Next.js on Vercel
- Setup domain
- Test production build

## 9.3 Webhook Deployment
- Connect Paystack/Flutterwave URLs
- Test live mode

---

# 10. POST-LAUNCH GROWTH

## 10.1 Affiliate System
- Referral links  
- Dashboard  
- Payout structure  

## 10.2 Gamification
- Badges  
- Streaks  
- Level-ups  

## 10.3 Community Features
- Comments  
- Discussions  
- Live classes  

---

# END OF FILE  
This `todo.md` is built for use directly inside Anti-Gravity.
