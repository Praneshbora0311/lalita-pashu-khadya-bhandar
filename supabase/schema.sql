-- ==============================================================================
-- LALITA PASHU KHADYA BHANDAR — Supabase / PostgreSQL Schema & Security (RLS)
-- Supports Many-to-Many Animal Assignments, Three-Language Content (EN/MR/HI),
-- Optional Product Images, and Strictly NO Pricing Columns.
-- ==============================================================================

-- 1. Categories table (the 6 animal catalogues)
create table if not exists public.animal_categories (
  slug text primary key check (slug in ('cow', 'horses', 'goats', 'sheep', 'hens', 'buffaloes')),
  name text not null,
  marathi_name text not null,
  short_description text not null default '',
  hero_image_url text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.animal_categories (slug, name, marathi_name, short_description, sort_order)
values
  ('cow', 'Cow', 'गाय', 'Dedicated feed and nutrition catalogue for dairy and farm cows.', 1),
  ('horses', 'Horses', 'घोडे', 'Dedicated feed and nutrition catalogue for horses.', 2),
  ('goats', 'Goats', 'शेळ्या', 'Dedicated feed and nutrition catalogue for goats.', 3),
  ('sheep', 'Sheep', 'मेंढ्या', 'Dedicated feed and nutrition catalogue for sheep.', 4),
  ('hens', 'Hens', 'कोंबड्या', 'Dedicated feed and nutrition catalogue for poultry and hens.', 5),
  ('buffaloes', 'Buffaloes', 'म्हशी', 'Dedicated feed and nutrition catalogue for dairy and farm buffaloes.', 6)
on conflict (slug) do nothing;

-- 2. Products table (STRICTLY NO PRICE / MRP / DISCOUNT FIELDS; OPTIONAL image_url)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  animal_slug text references public.animal_categories(slug) on delete set null,
  catalogue_group text not null default 'general' check (catalogue_group in ('general', 'bharda_pashu_khadya')),
  name text not null,
  name_mr text not null default '',
  name_hi text not null default '',
  description text not null default '',
  description_mr text not null default '',
  description_hi text not null default '',
  benefits_en text not null default '',
  benefits_mr text not null default '',
  benefits_hi text not null default '',
  precautions_en text not null default '',
  precautions_mr text not null default '',
  precautions_hi text not null default '',
  storage_en text not null default '',
  storage_mr text not null default '',
  storage_hi text not null default '',
  nutrition_notes text not null default '',
  source_urls jsonb not null default '[]'::jsonb,
  verification_status text not null default 'verified' check (verification_status in ('verified', 'pending_verification')),
  image_url text default '',
  is_published boolean not null default true,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_animal_slug on public.products (animal_slug);
create index if not exists idx_products_catalogue_group on public.products (catalogue_group);
create index if not exists idx_products_public_filter on public.products (animal_slug, is_published, is_available);

-- 3. Many-to-many junction table (one product -> any combination of animal categories)
create table if not exists public.product_animals (
  product_id uuid not null references public.products(id) on delete cascade,
  animal_slug text not null references public.animal_categories(slug) on delete restrict,
  primary key (product_id, animal_slug)
);

create index if not exists idx_product_animals_slug on public.product_animals (animal_slug);

-- 4. Gallery table
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Site Settings & Verified Contact Info
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value)
values (
  'contact',
  '{
    "businessName": "LALITA PASHU KHADYA BHANDAR",
    "marathiName": "ललिता पशु खाद्य भांडार",
    "tagline": "पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते",
    "phones": ["9422033035", "9404314103", "7498503346"],
    "whatsappNumber": "9404314103",
    "address": "",
    "googleMapsUrl": "",
    "businessHours": ""
  }'::jsonb
)
on conflict (key) do nothing;

insert into public.site_settings (key, value)
values (
  'site_media',
  '{
    "heroImageUrl": "",
    "aboutImageUrl": ""
  }'::jsonb
)
on conflict (key) do nothing;

-- 6. Private Admin Users & Sessions
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_sessions (
  token_hash text primary key,
  admin_id uuid not null references public.admin_users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_sessions_admin_id on public.admin_sessions (admin_id);
create index if not exists idx_admin_sessions_expires_at on public.admin_sessions (expires_at);

-- Explicit least-privilege grants
revoke all on public.admin_users from anon, authenticated;
revoke all on public.admin_sessions from anon, authenticated;
revoke insert, update, delete on public.animal_categories, public.products, public.product_animals, public.gallery_images, public.site_settings from anon, authenticated;
grant select on public.animal_categories, public.products, public.product_animals, public.gallery_images, public.site_settings to anon, authenticated;

-- RLS policies
alter table public.animal_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_animals enable row level security;
alter table public.gallery_images enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;

drop policy if exists "Public can read animal categories" on public.animal_categories;
create policy "Public can read animal categories"
  on public.animal_categories for select to anon, authenticated using (true);

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select to anon, authenticated using (is_published = true);

drop policy if exists "Public can read product animal assignments" on public.product_animals;
create policy "Public can read product animal assignments"
  on public.product_animals for select to anon, authenticated using (true);

drop policy if exists "Public can read published gallery images" on public.gallery_images;
create policy "Public can read published gallery images"
  on public.gallery_images for select to anon, authenticated using (is_published = true);

drop policy if exists "Public can read public contact settings" on public.site_settings;
create policy "Public can read public contact settings"
  on public.site_settings for select to anon, authenticated using (key in ('contact', 'site_media'));

-- Storage bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lalita-media', 'lalita-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Public can view uploaded media" on storage.objects;
create policy "Public can view uploaded media"
  on storage.objects for select to anon, authenticated using (bucket_id = 'lalita-media');
