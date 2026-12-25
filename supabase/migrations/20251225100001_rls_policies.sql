-- RedDrizzle Tech — Row Level Security policies

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = auth.uid()
      and is_active = true
  );
$$;

revoke all on function public.is_active_admin() from public;
grant execute on function public.is_active_admin() to authenticated, anon, service_role;

-- Enable RLS on every application table
alter table public.users enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.services enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.availability_slots enable row level security;
alter table public.appointments enable row level security;
alter table public.reviews enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.notifications enable row level security;

-- users
create policy users_select_own on public.users
  for select to authenticated
  using (id = auth.uid() or public.is_active_admin());

create policy users_update_own on public.users
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- admin_profiles
create policy admin_profiles_select_own_or_admin on public.admin_profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_active_admin());

create policy admin_profiles_admin_write on public.admin_profiles
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- services
create policy services_public_read on public.services
  for select to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy services_admin_all on public.services
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- project_categories
create policy project_categories_public_read on public.project_categories
  for select to anon, authenticated
  using (true);

create policy project_categories_admin_all on public.project_categories
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- projects
create policy projects_public_read on public.projects
  for select to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy projects_admin_all on public.projects
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- project_images
create policy project_images_public_read on public.project_images
  for select to anon, authenticated
  using (
    public.is_active_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.is_published = true
    )
  );

create policy project_images_admin_all on public.project_images
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- inquiries: anon insert only (constrained); admin full access
create policy inquiries_anon_insert on public.inquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and admin_notes is null
    and assigned_to is null
  );

create policy inquiries_admin_all on public.inquiries
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- availability_slots
create policy availability_slots_public_read on public.availability_slots
  for select to anon, authenticated
  using (
    public.is_active_admin()
    or (status = 'open' and starts_at > now())
  );

create policy availability_slots_admin_all on public.availability_slots
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- appointments: anon insert pending against open future slots
create policy appointments_anon_insert on public.appointments
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and admin_notes is null
    and google_event_id is null
    and availability_slot_id is not null
    and exists (
      select 1
      from public.availability_slots s
      where s.id = availability_slot_id
        and s.status = 'open'
        and s.starts_at > now()
    )
  );

create policy appointments_admin_all on public.appointments
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- reviews
create policy reviews_public_read on public.reviews
  for select to anon, authenticated
  using (status = 'approved' or public.is_active_admin());

create policy reviews_anon_insert on public.reviews
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and is_featured = false
    and moderated_by is null
    and moderated_at is null
  );

create policy reviews_admin_all on public.reviews
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- testimonials / faqs
create policy testimonials_public_read on public.testimonials
  for select to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy testimonials_admin_all on public.testimonials
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy faqs_public_read on public.faqs
  for select to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy faqs_admin_all on public.faqs
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- products (read published; no public orders)
create policy product_categories_public_read on public.product_categories
  for select to anon, authenticated
  using (true);

create policy product_categories_admin_all on public.product_categories
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy products_public_read on public.products
  for select to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy products_admin_all on public.products
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy orders_admin_select on public.orders
  for select to authenticated
  using (public.is_active_admin());

create policy order_items_admin_select on public.order_items
  for select to authenticated
  using (public.is_active_admin());

-- site_settings
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (is_public = true or public.is_active_admin());

create policy site_settings_admin_all on public.site_settings
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- notifications: own rows for active admins
create policy notifications_own on public.notifications
  for select to authenticated
  using (
    recipient_user_id = auth.uid()
    and public.is_active_admin()
  );

create policy notifications_own_update on public.notifications
  for update to authenticated
  using (
    recipient_user_id = auth.uid()
    and public.is_active_admin()
  )
  with check (
    recipient_user_id = auth.uid()
    and public.is_active_admin()
  );
