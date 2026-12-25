-- RedDrizzle Tech — production-safe seed
-- No fake approved reviews. No invented email/phone/logo.
-- Upsert on natural keys (slug / key). Slots generated for Asia/Kolkata.

-- ---------------------------------------------------------------------------
-- site_settings
-- ---------------------------------------------------------------------------

insert into public.site_settings (key, value, is_public) values
  ('business_name', '"RedDrizzle Tech"'::jsonb, true),
  ('tagline', '"We build websites that grow businesses online."'::jsonb, true),
  ('location', '"Pune, Maharashtra, India"'::jsonb, true),
  ('instagram_handle', '"reddrizzle_tech"'::jsonb, true),
  ('instagram_url', '"https://instagram.com/reddrizzle_tech"'::jsonb, true),
  ('business_email', '""'::jsonb, false),
  ('business_phone', '""'::jsonb, false),
  ('whatsapp_number', '""'::jsonb, false),
  ('logo_url', '""'::jsonb, true),
  ('maps_embed_url', '""'::jsonb, false),
  ('timezone', '"Asia/Kolkata"'::jsonb, true),
  ('ecommerce_enabled', 'false'::jsonb, true)
on conflict (key) do update
  set value = excluded.value,
      is_public = excluded.is_public,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------

insert into public.services (slug, title, summary, description, icon_key, is_featured, is_published, sort_order)
values
  (
    'web-design',
    'Custom website design',
    'Distinctive visual systems and page layouts tailored to your brand.',
    'We design clear, conversion-focused websites with a premium agency aesthetic—never generic templates.',
    'design',
    true,
    true,
    10
  ),
  (
    'web-development',
    'Full-stack web development',
    'Fast, maintainable Next.js sites and product experiences.',
    'From marketing sites to operational tools, we build with TypeScript, modern APIs, and reliable hosting.',
    'code',
    true,
    true,
    20
  ),
  (
    'redesign',
    'Website redesign & modernization',
    'Refresh outdated sites into modern, mobile-first experiences.',
    'We audit structure, content, and performance, then rebuild for clarity, speed, and SEO foundations.',
    'refresh',
    true,
    true,
    30
  ),
  (
    'maintenance',
    'Care plans & maintenance',
    'Ongoing updates, monitoring, and small improvements.',
    'Keep your site secure and current with scheduled updates and a clear communication loop.',
    'care',
    false,
    true,
    40
  ),
  (
    'seo-basics',
    'On-page SEO foundations',
    'Technical and content basics that help people find you.',
    'Metadata, structure, local business signals, and page performance tuned for discoverability.',
    'seo',
    false,
    true,
    50
  )
on conflict (slug) do update
  set title = excluded.title,
      summary = excluded.summary,
      description = excluded.description,
      icon_key = excluded.icon_key,
      is_featured = excluded.is_featured,
      is_published = excluded.is_published,
      sort_order = excluded.sort_order,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- project categories (empty portfolio until real case studies exist)
-- ---------------------------------------------------------------------------

insert into public.project_categories (slug, name, description, sort_order)
values
  ('business-sites', 'Business sites', 'Company and service websites', 10),
  ('startups', 'Startups', 'Early-stage product and launch sites', 20),
  ('landing-pages', 'Landing pages', 'Campaign and conversion pages', 30)
on conflict (slug) do update
  set name = excluded.name,
      description = excluded.description,
      sort_order = excluded.sort_order,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- FAQs
-- ---------------------------------------------------------------------------

-- Idempotent FAQ seed (delete by known questions, then insert)
delete from public.faqs
where question in (
  'What services do you offer?',
  'How does a project kickoff work?',
  'How do I book a consultation?',
  'What is your typical timeline?',
  'Do you work with startups?',
  'Where are you based?',
  'How do I request a quote?',
  'How can I contact you?'
);

insert into public.faqs (question, answer, category, is_published, sort_order)
values
  (
    'What services do you offer?',
    'Custom website design, full-stack development, redesigns, care plans, and on-page SEO foundations for individuals, startups, and businesses.',
    'general',
    true,
    10
  ),
  (
    'How does a project kickoff work?',
    'Share goals via the inquiry form. We clarify scope, timeline, and next steps before any build begins.',
    'process',
    true,
    20
  ),
  (
    'How do I book a consultation?',
    'Use the Appointments page to pick an open slot in Asia/Kolkata time. You will receive confirmation once the booking is accepted.',
    'booking',
    true,
    30
  ),
  (
    'What is your typical timeline?',
    'Timelines depend on scope. A focused landing page can ship in days; larger sites are planned in clear milestones after kickoff.',
    'process',
    true,
    40
  ),
  (
    'Do you work with startups?',
    'Yes. We partner with early-stage teams that need a polished web presence without unnecessary complexity.',
    'general',
    true,
    50
  ),
  (
    'Where are you based?',
    'Pune, Maharashtra, India. We work remotely with clients across India and beyond.',
    'general',
    true,
    60
  ),
  (
    'How do I request a quote?',
    'Submit the project inquiry form with as much context as you can. We follow up with clarifying questions and a clear proposal.',
    'sales',
    true,
    70
  ),
  (
    'How can I contact you?',
    'Reach us via the contact or inquiry forms on this site, or message @reddrizzle_tech on Instagram. Phone and email will be listed here once published.',
    'contact',
    true,
    80
  );

-- ---------------------------------------------------------------------------
-- Availability: next 10 business days (Mon–Sat), Asia/Kolkata
-- Slots: 11:00–11:30, 12:00–12:30, 16:00–16:30 IST
-- ---------------------------------------------------------------------------

do $$
declare
  d date;
  days_added int := 0;
  cursor_day date := (timezone('Asia/Kolkata', now()))::date + 1;
  slot_starts text[] := array['11:00', '12:00', '16:00'];
  t text;
  start_ts timestamptz;
  end_ts timestamptz;
begin
  while days_added < 10 loop
    -- Skip Sundays (ISO DOW 7)
    if extract(isodow from cursor_day) <> 7 then
      foreach t in array slot_starts loop
        start_ts := (cursor_day::text || ' ' || t || ':00')::timestamp
          at time zone 'Asia/Kolkata';
        end_ts := start_ts + interval '30 minutes';

        insert into public.availability_slots (starts_at, ends_at, status, timezone)
        select start_ts, end_ts, 'open', 'Asia/Kolkata'
        where not exists (
          select 1
          from public.availability_slots s
          where s.starts_at = start_ts
            and s.ends_at = end_ts
        )
        and not exists (
          select 1
          from public.availability_slots s
          where tstzrange(s.starts_at, s.ends_at, '[)') && tstzrange(start_ts, end_ts, '[)')
            and s.status in ('open', 'booked')
        );
      end loop;
      days_added := days_added + 1;
    end if;
    cursor_day := cursor_day + 1;
  end loop;
end $$;

-- NOTE: Do not seed approved reviews. Admin user is created via Supabase Auth invite;
-- link with SEED_ADMIN_EMAIL outside this file (Dashboard / one-off script).
