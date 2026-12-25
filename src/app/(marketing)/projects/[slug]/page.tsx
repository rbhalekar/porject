import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {

  const { slug } = await params;
  return { title: `Project · ${slug}` };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;

  if (!hasSupabasePublicEnv()) {
    return (
      <div className="pb-20">
        <PageIntro title="Project unavailable" description="Connect Supabase to load case studies." />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link href="/projects" className="text-sm font-semibold text-accent hover:underline">
            ← Back to projects
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("slug, title, summary, body, client_name, seo_title, seo_description")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!data) notFound();

  return (
    <div className="pb-20">
      <PageIntro
        eyebrow={data.client_name || "Case study"}
        title={data.title}
        description={data.summary}
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
        {data.body ? (
          <div className="prose prose-slate whitespace-pre-wrap dark:prose-invert">{data.body}</div>
        ) : (
          <p className="text-slate">{data.summary}</p>
        )}
        <Link href="/projects" className="inline-block text-sm font-semibold text-accent hover:underline">
          ← All projects
        </Link>
      </article>
    </div>
  );
}
