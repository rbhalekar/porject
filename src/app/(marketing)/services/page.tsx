import Link from "next/link";
import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Services",
  description: "Web design, development, redesign, care plans, and SEO foundations.",
};

export const instant = false;


const fallback = [
  {
    slug: "web-design",
    title: "Custom website design",
    summary: "Distinctive visual systems and page layouts tailored to your brand.",
  },
  {
    slug: "web-development",
    title: "Full-stack web development",
    summary: "Fast, maintainable Next.js sites and product experiences.",
  },
  {
    slug: "redesign",
    title: "Website redesign & modernization",
    summary: "Refresh outdated sites into modern, mobile-first experiences.",
  },
  {
    slug: "maintenance",
    title: "Care plans & maintenance",
    summary: "Ongoing updates, monitoring, and small improvements.",
  },
  {
    slug: "seo-basics",
    title: "On-page SEO foundations",
    summary: "Technical and content basics that help people find you.",
  },
];

export default async function ServicesPage() {
  let services = fallback;
  let note: string | null = null;

  if (hasSupabasePublicEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("services")
        .select("slug, title, summary")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      if (data?.length) services = data;
    } catch {
      note = "Showing catalogue preview while the database connection is unavailable.";
    }
  } else {
    note = "Supabase is not configured yet — showing seeded catalogue preview.";
  }

  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Services"
        title="What we build"
        description="Clear offerings for individuals, startups, and businesses that need a reliable web partner."
      />
      {note ? (
        <p className="mx-auto max-w-6xl px-4 pb-4 text-sm text-slate sm:px-6">{note}</p>
      ) : null}
      <ul className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
        {services.map((service) => (
          <li key={service.slug} className="border-t border-border pt-5">
            <Link href={`/services/${service.slug}`} className="group block">
              <h2 className="text-xl font-semibold text-navy group-hover:text-brand dark:text-foreground">
                {service.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate">{service.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
