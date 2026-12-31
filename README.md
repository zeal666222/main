# Karmic Ascension – Vedic Astrology™

Production-ready full-stack website for Astro Neelabh Shivam Ji, Prayagraj.
Next.js 16 App Router + Supabase (auth, leads, CMS, RLS) + Cloudflare Workers LLM failover + AI concierge (Ananya Sharma).

## Stack

- **Framework:** Next.js 16.5.3 (App Router), React 19
- **Styling:** Custom CSS design system (no Tailwind)
- **Backend:** Supabase (Auth, Database, Realtime, Storage) + optional Express API (`server/index.js`)
- **AI Concierge:** Cloudflare Workers (`worker/llm-router.js`) with Groq → Cerebras → Gemini → OpenRouter failover
- **Icons:** lucide-react
- **3D Globe:** globe.gl (lazy-loaded, SVG fallback)
- **Language:** JavaScript (not TypeScript)

## Project Structure

```
app/                    # Next.js App Router pages & API routes
  layout.js             # Root layout, providers, metadata, JSON-LD
  page.js               # Home
  about/, gallery/, research/, contact/, packages-pricing/, reviews/
  dashboard/            # Client portal (DashboardExperience)
  admin/                # Admin CRM & CMS (AdminExperience)
  login/, signup/       # Auth pages
  auth/confirm/         # Supabase email confirmation handler (route)
  book-consultation/    # Booking form -> /api/leads
  tools-numerology/, tools-horoscope/  # Free tools
  pending-karma/, full-consultation/, astrology-individual/, astrology-business/,
  numerology-personal/, numerology-business/, marriage-kundli/, career-wealth/,
  muhurat/, birth-time-rectification/, vastu-energy/  # Service pages
  api/leads/, api/activity/, api/numerology-note/
components/             # React components (client & shared)
lib/                    # Data seeds, utilities, numerology, Supabase clients, auth/currency/site-data providers
public/images/          # SVG assets (portrait, gallery, og-cover, favicon, ananya avatar)
supabase/schema.sql     # Database schema, RLS, triggers, storage bucket, seeds
server/index.js         # Optional standalone Express API
worker/llm-router.js    # Cloudflare Worker LLM failover + concierge endpoint
scripts/generate-service-pages.js  # Service page generator
```

## Quick Start

### 1. Install dependencies

```powershell
npm.cmd install --no-audit --no-fund
```

> Note: `npm.ps1` is blocked by PowerShell execution policy on this machine. Use `npm.cmd` instead of `npm`.

### 2. Configure environment

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local` with your Supabase project URL, anon key, service role key, and optional Cloudflare worker URL + LLM keys.

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the entire contents of `supabase/schema.sql`.
   - This creates `profiles`, `site_content`, `services`, `leads`, `user_activities` tables.
   - Enables RLS and sets up policies.
   - Creates the `site-media` storage bucket.
   - Seeds 12 services and 12 `site_content` keys.
3. Create your admin profile:
   ```sql
   update public.profiles set role='admin' where email='you@example.com';
   ```
4. (Optional) Enable email confirmations in Supabase Auth > Settings if you want sign-up confirmation emails.

### 4. Run locally

```powershell
# Next.js dev server (port 3000)
npm.cmd run dev

# Optional standalone Express API (port 4000)
npm.cmd run api
```

Open http://localhost:3000.

### 5. Build

```powershell
npm.cmd run build
npm.cmd start
```

## Key Features

### Public site
- Home, About, Gallery, Research, Contact, Packages & Pricing, Reviews
- 11 service pages with booking links, FAQs, and related services
- Free numerology calculator (Mulank, Bhagyank, Kua, Lo Shu grid)
- Daily Vedic rashi/horoscope tool
- 3D Earth globe on the home page (lazy WebGL, SVG fallback)
- Ananya Sharma AI concierge widget (deterministic lead capture + WhatsApp handoff)
- Currency toggle (INR/USD)
- Multi-language metadata + JSON-LD ProfessionalService schema

### Auth & portal
- Email/password sign-in & sign-up via Supabase Auth
- Email confirmation flow (`/auth/confirm` route)
- Client portal `/dashboard` with birth vault, saved notes, and own leads
- Admin promotion via SQL (`role='admin'`)

### Admin (`/admin`)
- Leads CRM: search, filter, status, notes, CSV export, WhatsApp, transcript modal
- Activity feed (latest 300 events)
- Site Content & CMS: edit `site_content` keys, upload images to `site-media`
- Services manager: inline edit/create services, sort order, featured flag
- Admin guard: redirects non-admin profiles to access-restricted page

### API routes
- `POST /api/leads` — create a lead (rate-limited 12/10min per IP), logs `user_activities`
- `POST /api/activity` — log a user activity event
- `GET /api/auth/confirm` — Supabase email confirmation callback

### Cloudflare Worker (`worker/llm-router.js`)
- `POST /chat` — Ananya Sharma concierge with LLM failover (Groq → Cerebras → Gemini → OpenRouter)
- `POST /extract` — JSON field extraction from free text
- `GET /health` — health check
- Optional n8n webhook forwarding on lead creation

## Deployment

### Vercel (recommended for Next.js)
1. Push to GitHub.
2. Import the repo in Vercel.
3. Add all environment variables from `.env.example`.
4. Deploy. Set the Build Command to `npm.cmd run build` (or `npm run build`).

### Cloudflare Worker
Deploy `worker/llm-router.js` to Cloudflare Workers, add secrets for LLM keys via `wrangler secret put`, then set `WORKER_URL` in your Next.js env.

### Supabase Storage
Ensure the `site-media` bucket is public-read. Admin uploads go to folders: `hero`, `about`, `concierge`, `gallery`.

## Email Confirmation

Supabase sign-up sends a confirmation email by default if email confirmations are enabled. The confirmation callback is handled at `/api/auth/confirm`, which redirects to `/login` on success or failure.

If email confirmations are disabled, sign-up creates a session immediately and redirects to `/dashboard`.

## Admin Promotion

After creating your first account, promote it to admin in the Supabase SQL Editor:

```sql
update public.profiles set role='admin' where email='your-email@example.com';
```

Then sign in and visit `/admin`.

## Known Notes / To-Do Before Production

- **ESLint is not installed.** `npm run lint` will fail until `eslint` and `eslint-config-next` are added as dev dependencies.
- **Supabase must be configured** for any data writes (leads, dashboard, admin). Without env vars, the site still renders but shows configuration warnings and APIs return 503.
- **Images:** Placeholder SVGs exist in `public/images/`. Replace with real photos before launch.
- **Middleware:** The `middleware.js` file convention is deprecated in Next.js 16; migrate to `middleware.ts` in `src/` or use the `proxy` config when convenient.
- **LLM keys:** The AI concierge works deterministically without provider keys; add Groq/Cerebras/Gemini/OpenRouter keys to the worker for real AI responses.
- **Express API:** `server/index.js` is an optional self-hosted/VPS alternative to the Next.js API routes. It requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## License

Private – Karmic Ascension – Vedic Astrology™.
