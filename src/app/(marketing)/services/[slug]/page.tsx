import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const catalog: Record<
  string,
  { title: string; summary: string; description: string }
> = {
  "web-design": {
    title: "Custom website design",
    summary: "Distinctive visual systems and page layouts tailored to your brand.",
    description:
      "We design clear, conversion-focused websites with a premium agency aesthetic—never generic templates.",
  },
  "web-development": {
    title: "Full-stack web development",
    summary: "Fast, maintainable Next.js sites and product experiences.",
    description:
      "From marketing sites to operational tools, we build with TypeScript, modern APIs, and reliable hosting.",
  },
  redesign: {
    title: "Website redesign & modernization",
    summary: "Refresh outdated sites into modern, mobile-first experiences.",
    description:
      "We audit structure, content, and performance, then rebuild for clarity, speed, and SEO foundations.",
  },
  maintenance: {
    title: "Care plans & maintenance",
    summary: "Ongoing updates, monitoring, and small improvements.",
    description:
      "Keep your site secure and current with scheduled updates and a clear communication loop.",
  },
  "seo-basics": {
    title: "On-page SEO foundations",
    summary: "Technical and content basics that help people find you.",
    description:
      "Metadata, structure, local business signals, and page performance tuned for discoverability.",
  },
};

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {

  const { slug } = await params;
  const item = catalog[slug];
  return {
    title: item?.title || "Service",
    description: item?.summary,
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  let service = catalog[slug] ? { slug, ...catalog[slug] } : null;

  if (hasSupabasePublicEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("services")
        .select("slug, title, summary, description")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (data) service = data;
    } catch {
      // fall through to catalog
    }
  }

  if (!service) notFound();

  return (
    <div className="pb-20">
      <PageIntro title={service.title} description={service.summary} />
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <p className="max-w-3xl text-base leading-relaxed text-slate">
          {service.description || service.summary}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/inquiry"
            className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          >
            Start Your Project
          </Link>
          <Link href="/services" className="text-sm font-semibold text-accent hover:underline">
            ← All services
          </Link>
        </div>
      </div>
    </div>
  );
}
