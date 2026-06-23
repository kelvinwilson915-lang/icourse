# iCourse Platform

This is a scalable online course selling platform for the Nigerian market, built with the MERN stack (Next.js, Express, React, Node.js) and integrated with Supabase, Paystack, and other services.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- A Supabase account
- A Paystack account
- A Resend account
- A Google Cloud project with the Google Sheets API enabled

### Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    - Copy the `.env.example` file to a new file named `.env`.
    - Fill in the required environment variables for your Supabase, Paystack, Resend, and Google Sheets credentials.

4.  **Set up the database:**
    - Run Prisma migrate to create the database schema:
      ```bash
      npx prisma migrate dev --name init
      ```
    - (Optional) Seed the database with some test data.

5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The backend server will be running on `http://localhost:5000`.

### Frontend Setup

1.  **Navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    - Copy the `.env.local.example` file to a new file named `.env.local`.
    - Fill in the required environment variables for your Next.js app, including the backend API URL and your Supabase credentials.

4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The frontend development server will be running on `http://localhost:3000`.

## 🔧 Tech Stack

- **Frontend:** Next.js 14 (TypeScript, Tailwind CSS, App Router)
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL)
- **Payments:** Paystack
- **Email:** Resend
- **Data Backup:** Google Sheets API (with a queue system)
- **Hosting:** Vercel (frontend) + Render (backend)

## 🎨 Design System

- **Colors:**
  - Primary Green: `#10B981`
  - WhatsApp Green: `#25D366`
- **Typography:** Inter font
- **UI Components:** Tailwind CSS with custom styles

## 📝 API Endpoints

- `GET /api/courses`: Get all active courses
- `GET /api/courses/:slug`: Get a single course by slug
- `POST /api/checkout`: Create a new checkout session
- `POST /webhooks/paystack`: Handle Paystack webhooks
- `GET /api/user/courses`: Get courses for the authenticated user

---

This project was bootstrapped with [Gemini CLI](https://gemini.google.com/).
