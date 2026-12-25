import Link from "next/link";
import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected work from RedDrizzle Tech.",
};

export const instant = false;


export default async function ProjectsPage() {
  let projects: Array<{
    slug: string;
    title: string;
    summary: string;
    client_name: string | null;
  }> = [];
  let note =
    "Portfolio entries appear here once published. No demo case studies are fabricated for production.";

  if (hasSupabasePublicEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("projects")
        .select("slug, title, summary, client_name")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      projects = data ?? [];
      note = projects.length
        ? ""
        : "No published projects yet. Check back soon, or start a conversation about yours.";
    } catch {
      note = "Could not load projects from the database.";
    }
  }

  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Work"
        title="Explore our work"
        description="Real case studies when assets exist — never invented social proof."
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {note ? <p className="mb-8 text-sm text-slate">{note}</p> : null}
        {projects.length ? (
          <ul className="grid gap-8 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.slug} className="border-t border-border pt-5">
                <Link href={`/projects/${project.slug}`} className="group block">
                  <h2 className="text-xl font-semibold text-navy group-hover:text-brand dark:text-foreground">
                    {project.title}
                  </h2>
                  {project.client_name ? (
                    <p className="mt-1 text-xs tracking-wide text-slate uppercase">
                      {project.client_name}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-slate">{project.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-md border border-dashed border-border bg-surface px-5 py-10">
            <p className="text-sm text-slate">
              Have a project in mind?{" "}
              <Link href="/inquiry" className="font-semibold text-brand hover:underline">
                Start an inquiry
              </Link>{" "}
              or{" "}
              <Link href="/appointments" className="font-semibold text-accent hover:underline">
                book a consultation
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
