# TalentScan AI - Intelligent Resume Screening SaaS Platform

TalentScan AI is a premium, enterprise-grade SaaS dashboard designed for recruiters to automate candidate sourcing, parse resumes, calculate deep ATS skill-compatibility ratings, compare applicants side-by-side, and orchestrate hiring workflows using Supabase and OpenAI.

---

## ✨ Features

- 🔐 **Dual Auth Flow**: Secure email/password login and one-click Google Sign-In managed by Supabase Auth with persistent sessions.
- ⚡ **Realtime Database Synchronization**: Postgres trigger channels automatically broadcast data modifications to all active browser tabs instantly.
- 📂 **Supabase Object Storage**: Upload PDF and text resume attachments directly to a secure, public Supabase Storage bucket.
- 🧠 **OpenAI Resume Parsing**: Leverage `gpt-4o-mini` to extract experience, certifications, matched/missing skills, project lists, and languages directly from parsed files.
- 📈 **Real-Time Analytics & Recharts Funnels**: Dynamic dashboard widgets rendering hiring pipeline conversions, average ATS scores, job distribution, and applicant timelines.
- 👥 **Candidate Profile & AI Assistant Chat**: Drill down into specific candidate resumes and chat interactively with an AI agent trained on the candidate's actual qualifications.
- 📊 **Position & Candidate Management (CRUD)**: Create, edit, and delete jobs with target stacks; shortlist, accept, or reject candidate applications in real-time.
- 📥 **High-Fidelity Document Exports**: Instantly download reports as Excel spreadsheets, CSV data tables, or print candidate profiles to PDF.

---

## 🛠️ Technology Stack

- **Frontend Core**: React 19, Vite 8, React Router DOM 7
- **Styling**: Tailwind CSS v4 (native `@theme` and utility classes)
- **Database & Storage**: Supabase Postgres Client, Supabase Storage Buckets
- **AI Integrations**: OpenAI Chat Completions API
- **Charts & Motion**: Recharts, Framer Motion, Lucide icons
- **Document Parsing**: Client-side PDF.js text extraction

---

## 📦 Installation & Local Setup

### 1. Clone & Install Dependencies
Ensure you have Node.js (v18+) and npm installed:
```bash
# Clone the repository
git clone https://github.com/your-org/resume-scrinig-ai.git
cd resume-scrinig-ai

# Install packages
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory by copying the example:
```bash
cp .env.example .env
```
Open `.env` and fill in your Supabase credentials:
```env
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-api-key"

Note: OpenAI API credentials must be stored securely in your Supabase Project Secrets as `OPENAI_API_KEY`. Do not place server-only API keys in client-side `.env` files.
```

### 3. Initialize the Database Schema
1. Log into your [Supabase Console](https://supabase.com).
2. Open the **SQL Editor** on your target database.
3. Paste and run the entire contents of the `schema.sql` file located in the project root.
4. This script automatically:
   - Configures `profiles`, `jobs`, `candidates`, `applications`, `resumes`, `interviews`, `notifications`, and `activity_logs` tables.
   - Enforces **Row Level Security (RLS)**.
   - Sets up public read/write permission policies.
   - Creates the `resumes` storage bucket with appropriate access rights.

### 4. Run the Development Server
```bash
npm run dev
```
The application will start on [http://localhost:5173](http://localhost:5173).

---

## 🚀 Deployment Guide

### Deploying to Vercel
This repository includes a custom `vercel.json` to handle client-side SPA routing correctly.
1. Install Vercel CLI or link your repository to the **Vercel Dashboard**.
2. Make sure you map the Environment Variables in the project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - Set `OPENAI_API_KEY` in your Supabase Project Secrets (server-side secret)
3. Click deploy. Vercel automatically detects Vite and builds the client.

### Deploying to Netlify
This repository includes a `netlify.toml` file to manage routing redirects.
1. Connect the repository to **Netlify**.
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Add the required environment variables in Site settings -> Environment variables.
4. Trigger a deploy.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
