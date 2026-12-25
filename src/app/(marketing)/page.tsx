import Link from "next/link";
import type { Metadata } from "next";
import { HomeHero } from "@/components/marketing/hero";

export const metadata: Metadata = {
  title: "RedDrizzle Tech — Building Digital Experiences That Grow Businesses",
  description:
    "Premium web design and development for startups and businesses. Inquire, book a consultation, or explore our work.",
};

const previewServices = [
  {
    slug: "web-design",
    title: "Custom website design",
    summary: "Distinctive visual systems tailored to your brand.",
  },
  {
    slug: "web-development",
    title: "Full-stack development",
    summary: "Fast, maintainable Next.js experiences.",
  },
  {
    slug: "redesign",
    title: "Redesign & modernization",
    summary: "Refresh outdated sites into modern, mobile-first work.",
  },
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className="border-t border-border bg-white dark:bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-navy sm:text-3xl dark:text-foreground">
              Services built for growth
            </h2>
            <p className="mt-3 text-slate">
              From first launch to careful redesigns — clear scope, reliable delivery.
            </p>
          </div>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {previewServices.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group block border-t-2 border-brand/80 pt-4 transition"
                >
                  <h3 className="text-lg font-semibold text-navy group-hover:text-brand dark:text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{service.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Link href="/services" className="text-sm font-semibold text-accent hover:underline">
              View all services →
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-blue-soft/60 dark:bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-navy sm:text-3xl dark:text-foreground">
              Ready when you are
            </h2>
            <p className="mt-3 text-slate">
              Tell us about your project or book a consultation in Asia/Kolkata time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/inquiry"
              className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white"
            >
              Start Your Project
            </Link>
            <Link
              href="/appointments"
              className="rounded-md border border-navy/15 bg-white px-4 py-2.5 text-sm font-semibold text-navy dark:border-white/15 dark:bg-card dark:text-foreground"
            >
              Book a call
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
