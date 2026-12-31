# Karmic Ascension – Vedic Astrology™ (Project Context & Transfer Blueprint)

## 1. Project Overview
- **Brand**: Karmic Ascension – Vedic Astrology™
- **Owner**: Neelabh Shivam Ji, Prayagraj, Uttar Pradesh, India
- **Purpose**: Full-stack marketing + consultation booking + client portal + admin CRM/CMS for Vedic astrology services
- **Root path**: `C:\Users\Admin\Documents\main`
- **GitHub**: `https://github.com/zeal666222/main.git` (branch `main`)
- **Node**: v24.18.0, **npm**: 11.16.0 (use `npm.cmd` on Windows due to PS execution policy)

## 2. Tech Stack
- **Framework**: Next.js 16.5.3 (App Router), React 19.3.1
- **Language**: JavaScript (no TypeScript)
- **Styling**: Custom CSS design system in `app/globals.css` (maroon `#5C0A1B`, crimson `#9B111E`, gold `#D97706/#F59E0B`, ivory `#FFF8EE/#FFFDF9`, ink `#1F1215`)
- **Auth/DB**: Supabase (Postgres + Auth + Storage)
- **Optional backend**: Express (`server/index.js`) on port 4000
- **AI**: Cloudflare Worker `worker/llm-router.js` (Groq → Agnes AI → Gemini → OpenRouter) + Next.js API route `app/api/concierge/route.js`
- **Icons**: lucide-react
- **3D**: globe.gl + three (removed from home; still dependency)
- **Fonts**: Cinzel, Plus Jakarta Sans, Noto Serif Devanagari (Google Fonts)

## 3. Environment Variables (`.env.local`, gitignored)
```
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL=https://pglosivjxguyznmpqfgm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
WORKER_URL=          (empty — deploy worker)
WORKER_TOKEN=
GROQ_API_KEY=...
CEREBRAS_API_KEY=... (actually Agnes AI key)
GEMINI_API_KEY=...
OPENROUTER_API_KEY=
N8N_WEBHOOK_URL=
ADMIN_TOKEN=
```

## 4. Directory Structure
```
app/
  layout.js                 # Root layout, providers, metadata, JSON-LD, GlobalLoader
  page.js                   # Home
  globals.css               # Design system
  about/page.js
  admin/page.js
  astrology-business/page.js
  astrology-individual/page.js
  auth/confirm/page.js + route.js
  birth-time-rectification/page.js
  book-consultation/page.js
  career-wealth/page.js
  contact/page.js
  dashboard/page.js
  full-consultation/page.js
  gallery/page.js
  login/page.js
  marriage-kundli/page.js
  muhurat/page.js
  numerology-business/page.js
  numerology-personal/page.js
  packages-pricing/page.js
  pending-karma/page.js
  research/page.js
  reviews/page.js
  signup/page.js
  tools-horoscope/page.js
  tools-numerology/page.js
  vastu-energy/page.js
  api/
    activity/route.js
    concierge/route.js
    leads/route.js
    numerology-note/route.js
components/
  AdminExperience.jsx
  BookingExperience.jsx
  ConciergeWidget.jsx
  DashboardExperience.jsx
  GlobalLoader.jsx           # Uiverse moody-ladybug-99 loader
  HomeExperience.jsx
  PackagesPricing.jsx
  ReviewsSlideshow.jsx
  ServiceCard.jsx
  SideMenu.jsx               # Toggleable drawer; admin button at top if isAdmin
  SiteFooter.jsx
  SiteHeader.jsx
lib/
  auth.jsx                   # Auth context, isAdmin
  currency.jsx
  data.js                    # Branding, services, site data
  numerology.js
  blog-topics.js, blog.js    # Daily 6 AM IST editorial calendar & free-LLM generator
  site-data.jsx
  supabase/client.js, server.js
  utils.js
middleware.js
scripts/generate-service-pages.js
server/index.js              # Optional Express API
supabase/schema.sql          # Idempotent schema (DROP POLICY IF EXISTS)
worker/llm-router.js         # Cloudflare Worker LLM router
public/images/               # logo.webp, reviews/, SVG assets
```

## 5. Key Routes (31 total)
Home, About, Admin, Astrology Business/Individual, Auth Confirm, Birth Time Rectification, Book Consultation, Career & Wealth, Contact, Dashboard, Full Consultation, Gallery, Login, Marriage & Kundli, Muhurat, Numerology Business/Personal, Packages & Pricing, Pending Karma, Research, Reviews, Signup, Tools Horoscope/Numerology, Vastu Energy, plus API routes.

## 6. Database Schema (`supabase/schema.sql`)
- Tables: `profiles`, `leads`, `services`, `site_content`, `activity_log`
- RLS enabled; `is_admin()` helper; 22 policies; storage bucket `site-media`
- Seeds: 12 services, 12 content keys
- Idempotent: uses `DROP POLICY IF EXISTS` before each `CREATE POLICY`
- **Must be applied manually** in Supabase SQL Editor

## 7. Admin Setup
- Supabase project: `pglosivjxguyznmpqfgm`
- Admin user: `ceo@zealer.co.in` / `Zealer@666` (auth user created via service role API)
- To promote: run `insert into public.profiles (id, email, full_name, role) values ('9cf5fbed-ea67-41aa-b44a-08a1b6d16f38','ceo@zealer.co.in','CEO','admin') on conflict (id) do update set role='admin';`
- Login redirects admins to `/admin`; SideMenu shows admin button at top when `isAdmin`

## 8. AI Concierge (Ananya Sharma)
- Next.js API: `app/api/concierge/route.js` — multi-model orchestration (Agnes AI primary → Groq `openai/gpt-oss-20b` → Gemini)
- Cloudflare Worker: `worker/llm-router.js` — failover + `/chat`, `/extract`, `/health`, n8n webhook
- `WORKER_URL` empty → falls back to deterministic mode
- Frontend: `components/ConciergeWidget.jsx` — localStorage memory, delete chat, lead capture parsing

## 9. Notable Fixes Applied
- Footer blank space: removed `padding-left: var(--rail-w)` → `padding-left: 0`
- Global loader replaced with Uiverse `moody-ladybug-99` (scoped `ka-` classes)
- Reviews slideshow: `components/ReviewsSlideshow.jsx` with 13 images
- SideMenu: toggleable drawer (not persistently open)
- ServiceCard: free-service highlighting
- CSS: fixed orphaned `content: ''` line and extra closing brace
- Auth: RLS scope fixed in DashboardExperience (own leads only)

## 10. Pending / Blocked
- Supabase schema must be applied manually (no SQL exec from CLI)
- Cloudflare Worker not deployed (`WORKER_URL` empty)
- `npm run lint` unavailable (eslint not installed)
- GitHub remote contains PAT (rotate for security)
- Full high-end admin analytics (charts, user sessions, Ananya usage stats) not yet implemented
- Social profile URLs and Uiverse social button styling not wired into footer

## 11. Dev Commands
```bash
npm.cmd run dev      # http://localhost:3000
npm.cmd run build
npm.cmd run start
npm.cmd run api      # Express backend on 4000
```

## 12. Git
- Remote: `https://github.com/zeal666222/main.git`
- Last pushed commit: `d8c6a62` (admin button in side menu)
- `.env.local` is gitignored — never committed
