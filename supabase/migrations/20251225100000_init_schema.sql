-- RedDrizzle Tech — initial schema
-- Business timezone for appointments: Asia/Kolkata (stored as timestamptz UTC)

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.admin_role as enum ('owner', 'admin', 'editor');

create type public.inquiry_status as enum (
  'new', 'in_progress', 'quoted', 'won', 'lost', 'spam'
);

create type public.appointment_status as enum (
  'pending', 'confirmed', 'cancelled', 'completed', 'no_show'
);

create type public.availability_slot_status as enum (
  'open', 'booked', 'blocked'
);

create type public.review_status as enum (
  'pending', 'approved', 'rejected'
);

create type public.order_status as enum (
  'draft', 'pending_payment', 'paid', 'cancelled', 'refunded'
);

create type public.notification_channel as enum (
  'in_app', 'email'
);

create type public.notification_status as enum (
  'unread', 'read', 'archived'
);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- users (profile mirror of auth.users)
-- ---------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_email_key unique (email)
);

create unique index users_email_idx on public.users (email);

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ---------------------------------------------------------------------------
-- admin_profiles
-- ---------------------------------------------------------------------------

create table public.admin_profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  role public.admin_role not null default 'admin',
  is_active boolean not null default true,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index admin_profiles_active_idx
  on public.admin_profiles (is_active)
  where is_active = true;

create trigger admin_profiles_set_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  summary text not null,
  description text,
  icon_key text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_slug_key unique (slug)
);

create index services_published_sort_idx
  on public.services (is_published, sort_order);

create index services_featured_idx
  on public.services (is_featured)
  where is_published = true;

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- project_categories / projects / project_images
-- ---------------------------------------------------------------------------

create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_categories_slug_key unique (slug)
);

create trigger project_categories_set_updated_at
  before update on public.project_categories
  for each row execute function public.set_updated_at();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  client_name text,
  summary text not null,
  body text,
  category_id uuid references public.project_categories (id) on delete set null,
  cover_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  completed_on date,
  sort_order int not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_slug_key unique (slug)
);

create index projects_published_sort_idx
  on public.projects (is_published, sort_order);

create index projects_category_idx on public.projects (category_id);

create index projects_featured_idx
  on public.projects (is_featured)
  where is_published = true;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index project_images_project_sort_idx
  on public.project_images (project_id, sort_order);

-- ---------------------------------------------------------------------------
-- inquiries
-- ---------------------------------------------------------------------------

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  company text,
  service_id uuid references public.services (id) on delete set null,
  budget_range text,
  message text not null,
  status public.inquiry_status not null default 'new',
  source text,
  admin_notes text,
  assigned_to uuid references public.admin_profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inquiries_status_created_idx
  on public.inquiries (status, created_at desc);

create index inquiries_email_idx on public.inquiries (email);
create index inquiries_service_idx on public.inquiries (service_id);

create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- availability_slots
-- ---------------------------------------------------------------------------

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.availability_slot_status not null default 'open',
  timezone text not null default 'Asia/Kolkata',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_slots_range_chk check (ends_at > starts_at)
);

create index availability_slots_starts_idx
  on public.availability_slots (starts_at);

create index availability_slots_open_starts_idx
  on public.availability_slots (status, starts_at)
  where status = 'open';

-- Prevent overlapping active windows (open/booked) for single-staff calendar
alter table public.availability_slots
  add constraint availability_slots_no_overlap
  exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  )
  where (status in ('open', 'booked'));

create trigger availability_slots_set_updated_at
  before update on public.availability_slots
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- appointments (Asia/Kolkata business semantics; double-book protected)
-- ---------------------------------------------------------------------------

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  availability_slot_id uuid references public.availability_slots (id) on delete restrict,
  full_name text not null,
  email text not null,
  phone text,
  notes text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'Asia/Kolkata',
  status public.appointment_status not null default 'pending',
  google_event_id text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_range_chk check (ends_at > starts_at)
);

-- One active appointment per availability slot
create unique index appointments_active_slot_uidx
  on public.appointments (availability_slot_id)
  where availability_slot_id is not null
    and status in ('pending', 'confirmed');

-- Range exclusion for active appointments (custom/admin times without slot)
alter table public.appointments
  add constraint appointments_no_overlap_active
  exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  )
  where (status in ('pending', 'confirmed'));

create index appointments_status_starts_idx
  on public.appointments (status, starts_at);

create index appointments_email_idx on public.appointments (email);
create index appointments_starts_idx on public.appointments (starts_at);

create trigger appointments_set_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

-- Keep linked slot status in sync for active bookings
create or replace function public.sync_slot_on_appointment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.availability_slot_id is not null
       and new.status in ('pending', 'confirmed') then
      update public.availability_slots
        set status = 'booked', updated_at = now()
        where id = new.availability_slot_id;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.availability_slot_id is not null
       and old.status in ('pending', 'confirmed')
       and new.status in ('cancelled', 'completed', 'no_show') then
      update public.availability_slots
        set status = 'open', updated_at = now()
        where id = new.availability_slot_id
          and status = 'booked'
          and starts_at > now();
    elsif new.availability_slot_id is not null
       and new.status in ('pending', 'confirmed') then
      update public.availability_slots
        set status = 'booked', updated_at = now()
        where id = new.availability_slot_id;
    end if;
    return new;
  end if;

  return new;
end;
$$;

create trigger appointments_sync_slot
  after insert or update of status, availability_slot_id on public.appointments
  for each row execute function public.sync_slot_on_appointment();

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_email text,
  rating smallint not null,
  body text not null,
  status public.review_status not null default 'pending',
  project_id uuid references public.projects (id) on delete set null,
  is_featured boolean not null default false,
  moderated_by uuid references public.admin_profiles (user_id),
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_rating_chk check (rating between 1 and 5)
);

create index reviews_status_created_idx
  on public.reviews (status, created_at desc);

create index reviews_featured_idx
  on public.reviews (is_featured)
  where status = 'approved';

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- testimonials / faqs
-- ---------------------------------------------------------------------------

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  author_name text not null,
  author_title text,
  company text,
  avatar_url text,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index testimonials_published_sort_idx
  on public.testimonials (is_published, sort_order);

create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index faqs_published_sort_idx
  on public.faqs (is_published, sort_order);

create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- e-commerce stubs
-- ---------------------------------------------------------------------------

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger product_categories_set_updated_at
  before update on public.product_categories
  for each row execute function public.set_updated_at();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid references public.product_categories (id) on delete set null,
  name text not null,
  summary text,
  description text,
  price numeric(12, 2) not null,
  currency char(3) not null default 'INR',
  is_published boolean not null default false,
  is_available boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_price_chk check (price >= 0)
);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_email text not null,
  customer_name text not null,
  status public.order_status not null default 'draft',
  currency char(3) not null default 'INR',
  subtotal numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(12, 2) not null,
  quantity int not null,
  line_total numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  constraint order_items_qty_chk check (quantity > 0)
);

create index order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- site_settings / notifications
-- ---------------------------------------------------------------------------

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_profiles (user_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.admin_profiles (user_id) on delete cascade,
  channel public.notification_channel not null default 'in_app',
  status public.notification_status not null default 'unread',
  title text not null,
  body text,
  link_path text,
  entity_type text,
  entity_id uuid,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index notifications_recipient_status_created_idx
  on public.notifications (recipient_user_id, status, created_at desc);
