# RedDrizzle Tech

Production-oriented marketing + operations platform for **RedDrizzle Tech** (Pune, Maharashtra, India).

Stack: **Next.js App Router**, TypeScript, Tailwind CSS, Supabase (Postgres + Auth + RLS), React Hook Form + Zod. Hosted preferably on **Vercel**.

> Repository name is intentionally `porject` — do not rename.

## Quick start

```bash
npm install
cp .env.example .env.local
# fill Supabase keys when ready
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Local Next.js server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Production build |
| `npm run test` | Vitest (Zod + double-book helpers) |

## Supabase setup

1. Create a free Supabase project.
2. Copy **Project URL**, **anon key**, and **service role key** into `.env.local` (see `.env.example`).
3. Apply migrations:

```bash
# with Supabase CLI linked to your project
supabase db push
# or run SQL files in order under supabase/migrations/ in the SQL editor
```

4. Seed baseline content (services, FAQs, open slots, public settings):

```bash
# SQL editor or:
psql "$DATABASE_URL" -f supabase/seed.sql
```

5. Create the first admin in Supabase Auth (invite / dashboard). Then insert:

```sql
insert into public.users (id, email)
select id, email from auth.users where email = 'YOUR_ADMIN_EMAIL'
on conflict (id) do nothing;

insert into public.admin_profiles (user_id, role, is_active, display_name)
select id, 'owner', true, 'Owner'
from auth.users where email = 'YOUR_ADMIN_EMAIL'
on conflict (user_id) do update set is_active = true, role = 'owner';
```

**Service role** is server-only (`SUPABASE_SERVICE_ROLE_KEY`). Never expose it to the browser.

Without Supabase env vars, public pages still render; mutating APIs return **503** with a clear message. Zod validation still runs before that check on POST bodies.

## Resend (optional)

Set `RESEND_API_KEY`, `EMAIL_FROM`, and `ADMIN_NOTIFY_EMAIL` to enable transactional notify emails later. The foundation does not require Resend to submit inquiries.

## Deploy (Vercel)

1. Import this GitHub repo into Vercel.
2. Set the same env vars as `.env.example` (production values).
3. Deploy. Framework preset: Next.js.
4. Set `NEXT_PUBLIC_SITE_URL` to your production origin.

Cloudflare Pages/Workers remains a documented fallback; Vercel is preferred for App Router.

## Placeholders (do not invent)

- Business email / phone / WhatsApp
- Logo asset
- Google Maps embed
- Analytics / pixel IDs (env-configurable)

Known Instagram: [@reddrizzle_tech](https://instagram.com/reddrizzle_tech). Location: Pune, Maharashtra, India.

## Architecture docs

Project store docs (not in this repo): architecture, database schema, API surface, RLS outline, seed strategy.
