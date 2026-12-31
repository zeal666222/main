-- ============================================================================
-- KARMIC ASCENSION - VEDIC ASTROLOGY  |  Supabase schema, RLS, storage & seeds
-- Run this once in the Supabase SQL Editor (Dashboard > SQL Editor > New query).
-- Requires a project on Supabase Go True plan or newer (gen_random_uuid, pgcrypto).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. profiles  (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  dob date,
  tob time,
  pob text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- ----------------------------------------------------------------------------
-- 2. site_content  (key/value CMS; gallery is JSON in "value")
-- ----------------------------------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  label text not null,
  content_type text not null default 'text' check (content_type in ('text', 'textarea', 'image', 'json')),
  value text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- ----------------------------------------------------------------------------
-- 3. services
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'individual' check (category in ('individual', 'business')),
  discipline text not null default 'astrology' check (discipline in ('astrology', 'numerology', 'both', 'vastu')),
  short_desc text,
  price_inr numeric(12, 2) not null default 0,
  price_usd numeric(12, 2) not null default 0,
  duration_mins int,
  page_slug text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.services enable row level security;

create index if not exists services_active_sort_idx on public.services (is_active, sort_order);

-- ----------------------------------------------------------------------------
-- 4. leads  (bookings + AI concierge + tool captures)
-- ----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  dob date,
  tob time,
  pob text,
  email text not null,
  phone text,
  user_type text check (user_type in ('Individual', 'Business Founder', 'Family', 'Other')),
  service_name text,
  service_category text,
  user_query text,
  chat_transcript text,
  lead_source text not null default 'form' check (lead_source in ('form', 'ai_concierge', 'numerology_tool')),
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'paid', 'closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.leads enable row level security;

create index if not exists leads_status_idx on public.leads (status, created_at desc);
create index if not exists leads_user_idx on public.leads (user_id, created_at desc);
create index if not exists leads_email_idx on public.leads (lower(email));

-- ----------------------------------------------------------------------------
-- 5. user_activities  (intent signals for CRM scoring)
-- ----------------------------------------------------------------------------
create table if not exists public.user_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  user_email text,
  action_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.user_activities enable row level security;

create index if not exists user_activities_created_idx on public.user_activities (created_at desc);
create index if not exists user_activities_user_idx on public.user_activities (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- Security helpers
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at before update on public.site_content
for each row execute function public.set_updated_at();

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads
for each row execute function public.set_updated_at();

-- Automatically create a profile on sign-up (role stays 'user').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent users from promoting themselves through the profile update policy.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if public.is_admin() then
      return new;
    end if;
    if current_user in ('postgres', 'supabase_admin', 'service_role') then
      return new;
    end if;
    raise exception 'Only admins can change roles';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role before update on public.profiles
for each row execute function public.guard_profile_role();

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
to anon, authenticated
using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- site_content (public read, admin write)
drop policy if exists "site_content_select_public" on public.site_content;
create policy "site_content_select_public"
on public.site_content for select
to anon, authenticated
using (true);

drop policy if exists "site_content_admin_insert" on public.site_content;

create policy "site_content_admin_insert"
on public.site_content for insert
to authenticated
with check (public.is_admin());

drop policy if exists "site_content_admin_update" on public.site_content;

create policy "site_content_admin_update"
on public.site_content for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "site_content_admin_delete" on public.site_content;

create policy "site_content_admin_delete"
on public.site_content for delete
to authenticated
using (public.is_admin());

-- services (public read active, admin write)
drop policy if exists "services_select_active" on public.services;
create policy "services_select_active"
on public.services for select
to anon, authenticated
using (is_active = true or public.is_admin());

drop policy if exists "services_admin_insert" on public.services;

create policy "services_admin_insert"
on public.services for insert
to authenticated
with check (public.is_admin());

drop policy if exists "services_admin_update" on public.services;

create policy "services_admin_update"
on public.services for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "services_admin_delete" on public.services;

create policy "services_admin_delete"
on public.services for delete
to authenticated
using (public.is_admin());

-- leads (own or admin; anonymous intake allowed with no user_id)
drop policy if exists "leads_select_own_or_admin" on public.leads;
create policy "leads_select_own_or_admin"
on public.leads for select
to anon, authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "leads_insert_anonymous_or_owner" on public.leads;

create policy "leads_insert_anonymous_or_owner"
on public.leads for insert
to anon, authenticated
with check (
  (auth.uid() is null and user_id is null)
  or (auth.uid() is not null and user_id = auth.uid())
);

drop policy if exists "leads_admin_update" on public.leads;

create policy "leads_admin_update"
on public.leads for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "leads_admin_delete" on public.leads;

create policy "leads_admin_delete"
on public.leads for delete
to authenticated
using (public.is_admin());

-- user_activities (own or admin; anonymous AI concierge allowed)
drop policy if exists "activities_select_own_or_admin" on public.user_activities;
create policy "activities_select_own_or_admin"
on public.user_activities for select
to anon, authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "activities_insert_anonymous_or_owner" on public.user_activities;

create policy "activities_insert_anonymous_or_owner"
on public.user_activities for insert
to anon, authenticated
with check (
  (auth.uid() is null and user_id is null)
  or (auth.uid() is not null and user_id = auth.uid())
);

drop policy if exists "activities_admin_update" on public.user_activities;

create policy "activities_admin_update"
on public.user_activities for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "activities_admin_delete" on public.user_activities;

create policy "activities_admin_delete"
on public.user_activities for delete
to authenticated
using (public.is_admin());

-- ----------------------------------------------------------------------------
-- Storage: site-media (public read, admin write/delete)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site_media_public_read" on storage.objects;
create policy "site_media_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'site-media');

drop policy if exists "site_media_admin_insert" on storage.objects;
create policy "site_media_admin_insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "site_media_admin_update" on storage.objects;
create policy "site_media_admin_update"
on storage.objects for update
to authenticated
using (bucket_id = 'site-media' and public.is_admin())
with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "site_media_admin_delete" on storage.objects;
create policy "site_media_admin_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'site-media' and public.is_admin());

-- ----------------------------------------------------------------------------
-- Seeded services (edit/delete from /admin or update these rows)
-- ----------------------------------------------------------------------------
insert into public.services (title, category, discipline, short_desc, price_inr, price_usd, duration_mins, page_slug, is_featured, sort_order)
values
  ('Full Consultation (Holistic)', 'individual', 'astrology', 'Complete behavioural, lineage, karma, marriage and career synthesis.', 2001, 99, 60, 'full-consultation', true, 1),
  ('Past Life & Pending Karma Reading', 'individual', 'astrology', 'Rahu-Ketu axis, Atmakaraka, prarabdha and sanjita karma with fear-free remedies.', 1501, 79, 45, 'pending-karma', true, 2),
  ('Marriage & Kundli Matching', 'individual', 'astrology', 'Ashtakoot, Navamsa (D9), Manglik nuance and marriage timing.', 1101, 59, 30, 'marriage-kundli', true, 3),
  ('Career & Wealth Timing', 'individual', 'astrology', 'Dasamsa, D10, 2nd/11th houses and foreign settlement yogas.', 1101, 59, 30, 'career-wealth', false, 4),
  ('Business & Founder Astrology', 'business', 'astrology', 'Founder decision matrix, partner synastry, D10 and launch timing.', 1899, 126, 45, 'astrology-business', true, 5),
  ('Personal Name & Lo Shu Numerology', 'individual', 'numerology', 'Mulank, Bhagyank, Lo Shu planes, name spelling and lucky numbers.', 1539, 79, 30, 'numerology-personal', false, 6),
  ('Business & Brand Numerology', 'business', 'numerology', 'Brand vibration, incorporation date, bank/mobile digits and logo colour.', 5400, 297, 60, 'numerology-business', false, 7),
  ('Birth Time Rectification (BTR)', 'individual', 'astrology', 'Life-event calibration, D9/D60 vargas and Prashna for uncertain birth times.', 901, 49, 30, 'birth-time-rectification', false, 8),
  ('Vastu & Muhurat Alignment', 'business', 'vastu', '16-zone energy audit plus city-adjusted muhurat for launches or griha pravesh.', 1899, 99, 30, 'vastu-energy', false, 9),
  ('Dasha Transition Analysis', 'individual', 'astrology', 'Focused Mahadasha/Antardasha forecast and practical timing windows.', 601, 35, 20, 'astrology-individual', false, 10),
  ('Prashna Consultation (No Birth Time)', 'individual', 'astrology', 'Up to two focused questions answered through horary Prashna.', 651, 39, 30, 'astrology-individual', false, 11),
  ('Health & Vedic Remedies', 'individual', 'both', '6th/8th house review with grounded lifestyle, mantra and charitable remedies.', 501, 35, 30, 'astrology-individual', false, 12)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- Seeded site content (admin can overwrite from /admin)
-- ----------------------------------------------------------------------------
insert into public.site_content (key, label, content_type, value) values
  ('brand_name', 'Brand name', 'text', 'Karmic Ascension'),
  ('brand_tagline', 'Brand tagline', 'text', 'Vedic Astrology™ · Astro Neelabh Shivam Ji'),
  ('logo_url', 'Brand logo', 'image', '/images/logo.webp'),
  ('hero_title', 'Home headline', 'text', 'Decode Your Pending Karma with Analytical Vedic Precision'),
  ('hero_subtitle', 'Home introduction', 'textarea', 'Rooted in Prayagraj, Astro Neelabh Shivam Ji blends formal Guru-Parampara Jyotish (since 2019), independent research (since 2009), and analytical clarity to deliver fear-free, practical remedies for India and global NRI families.'),
  ('hero_image_url', 'Astro Neelabh Shivam Ji portrait', 'image', '/images/hero-neelabh.webp'),
  ('about_bio', 'About biography', 'textarea', 'Astro Neelabh Shivam Ji is a Vedic Astrology Researcher & Practitioner whose study of Vedic Astrology began in 2009 during graduation, deepened under formal Guru-Parampara mentorship in 2019, and earned publication in Lunar Astro Magazine (Vol. 2, 2023). His signature methodology, Karmic Ascension, identifies prarabdha and sanjita karmic blockages without superstition.'),
  ('about_image_url', 'About portrait', 'image', '/images/hero-neelabh.webp'),
  ('lineage_image_url', 'Lineage / research image', 'image', '/images/hero-neelabh.webp'),
  ('concierge_avatar_url', 'Ananya Sharma avatar', 'image', '/images/ananya.png'),
  ('whatsapp_number', 'WhatsApp / phone', 'text', '+91-8736066349'),
  ('contact_email', 'Contact email', 'text', 'karmicascension@neelabhshivam.com'),
  ('admin_email', 'Admin promotion email', 'text', 'ceo@zealer.co.in'),
  ('consultation_hours', 'Consultation hours', 'text', '07:00 pm - 09:30 pm IST (by appointment)'),
  ('gallery', 'Astro Neelabh Shivam Ji gallery', 'json', '[
    {"id":"gallery-1","title":"Prayagraj Sangam Sanctuary Portrait","caption":"Morning Panchang and dasha chart preparation in Prayagraj.","url":"/images/services/full-consultation.webp","alt":"Astro Neelabh Shivam Ji reviewing a Vedic birth chart at his desk"},
    {"id":"gallery-2","title":"Lunar Astro Published Research Desk","caption":"Author of Rahu vs Ketu - Amrit of Life (Vol. 2, 2023).","url":"/images/hero-neelabh.webp","alt":"Astro Neelabh Shivam Ji at a research desk"},
    {"id":"gallery-3","title":"Global NRI Video Consultation Studio","caption":"Evening IST and international timezone sessions.","url":"/images/services/individual-consultation.webp","alt":"Astro Neelabh Shivam Ji in a one-to-one consultation"},
    {"id":"gallery-4","title":"Navagraha and Yantra Sacred Alignment","caption":"Traditional invocation and remedial notes.","url":"/images/services/prashna.webp","alt":"Traditional Prashna chart and sacred alignment"}
  ]'),
  ('service_page_content', 'Service page text overrides', 'json', '{}'),
  ('service_images', 'Dedicated service WebP images', 'json', '{"full-consultation":{"src":"/images/services/full-consultation.webp","alt":"Astro Neelabh Shivam Ji reviewing a complete Vedic birth chart during a holistic consultation"},"pending-karma":{"src":"/images/services/pending-karma.webp","alt":"Rudraksha mala, palm-leaf manuscripts and a karmic Rahu-Ketu chart on a research desk"},"marriage-kundli":{"src":"/images/services/marriage-kundli.webp","alt":"Couple reviewing Marriage and Kundali Matching charts with an astrologer"},"career-wealth":{"src":"/images/services/career-wealth.webp","alt":"Career and Wealth Timing Dasamsa chart with dasha timeline on a study desk"},"astrology-business":{"src":"/images/services/astrology-business.webp","alt":"Founders analysing a business natal and transit chart in a consultation"},"numerology-personal":{"src":"/images/services/numerology-personal.webp","alt":"Personal Name and Lo Shu Numerology worksheet with Mulank and Bhagyank calculations"},"numerology-business":{"src":"/images/services/numerology-business.webp","alt":"Business and Brand Numerology worksheet with brand vibration and logo guidelines"},"birth-time-rectification":{"src":"/images/services/birth-time-rectification.webp","alt":"Birth Time Rectification timeline with D9 and D60 divisional charts"},"vastu-energy":{"src":"/images/services/vastu-muhurat.webp","alt":"Brass compass aligned over a house blueprint for Vastu and Muhurat evaluation"},"muhurat":{"src":"/images/services/vastu-muhurat.webp","alt":"Brass compass aligned over a house blueprint for Vastu and Muhurat evaluation"},"astrology-individual":{"src":"/images/services/individual-consultation.webp","alt":"One-to-one Vedic astrology consultation reviewing an individual birth chart"},"past-life-karma":{"src":"/images/services/pending-karma.webp","alt":"Rudraksha mala, palm-leaf manuscripts and a karmic Rahu-Ketu chart on a research desk"},"business-astrology":{"src":"/images/services/astrology-business.webp","alt":"Founders analysing a business natal and transit chart in a consultation"},"personal-numerology":{"src":"/images/services/numerology-personal.webp","alt":"Personal Name and Lo Shu Numerology worksheet with Mulank and Bhagyank calculations"},"business-numerology":{"src":"/images/services/numerology-business.webp","alt":"Business and Brand Numerology worksheet with brand vibration and logo guidelines"},"vastu-muhurat":{"src":"/images/services/vastu-muhurat.webp","alt":"Brass compass aligned over a house blueprint for Vastu and Muhurat evaluation"},"dasha-analysis":{"src":"/images/services/dasha-analysis.webp","alt":"Dasha Transition Analysis showing Vimshottari Mahadasha timing windows"},"prashna":{"src":"/images/services/prashna.webp","alt":"Cowrie shell over a North Indian Kundali for Prashna query analysis"},"health-remedies":{"src":"/images/services/health-remedies.webp","alt":"Health and Vedic Remedies chart with rudraksha, tulsi and brass diya"}}')
on conflict (key) do update
set label = excluded.label,
    content_type = excluded.content_type,
    value = excluded.value;

-- ----------------------------------------------------------------------------
-- Editorial blog (public read published, admin write; 6 AM daily LLM cron writes
-- with the server-side service role key)
-- ----------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  keywords text[] not null default '{}',
  author text not null default 'Astro Neelabh Shivam Ji Team',
  category text not null default 'Vedic Astrology',
  reading_time_mins int not null default 6,
  cover_image text,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_at timestamptz not null default now(),
  generated_by text not null default 'editorial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.blog_posts enable row level security;
create index if not exists blog_posts_published_idx on public.blog_posts (status, published_at desc);

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at before update on public.blog_posts
for each row execute function public.set_updated_at();

drop policy if exists "blog_posts_public_read" on public.blog_posts;
create policy "blog_posts_public_read"
on public.blog_posts for select
to anon, authenticated
using (status = 'published' or public.is_admin());

drop policy if exists "blog_posts_admin_insert" on public.blog_posts;
create policy "blog_posts_admin_insert"
on public.blog_posts for insert
to authenticated
with check (public.is_admin());

drop policy if exists "blog_posts_admin_update" on public.blog_posts;
create policy "blog_posts_admin_update"
on public.blog_posts for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "blog_posts_admin_delete" on public.blog_posts;
create policy "blog_posts_admin_delete"
on public.blog_posts for delete
to authenticated
using (public.is_admin());

-- ----------------------------------------------------------------------------
-- Promote the first admin after signing up (run once, replace the email):
-- update public.profiles set role = 'admin' where email = 'you@example.com';
-- ----------------------------------------------------------------------------