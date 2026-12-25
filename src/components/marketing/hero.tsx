"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/brand/logo";

export function HomeHero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden rd-grid-bg">
      <div className="absolute inset-0 rd-noise opacity-60" aria-hidden />
      <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 md:py-28">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-8">
            <Logo href={null} size="lg" priority className="drop-shadow-sm" />
          </div>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-navy sm:text-5xl md:text-6xl dark:text-foreground">
            Building Digital Experiences That Grow Businesses.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate">
            Modern web design and development for individuals, startups, and businesses —
            crafted in Pune with a focus on clarity, speed, and conversion.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/inquiry"
              className="inline-flex items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
            >
              Start Your Project
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-md border border-navy/15 bg-white/70 px-5 py-3 text-sm font-semibold text-navy transition hover:border-accent hover:text-navy dark:border-white/15 dark:bg-white/5 dark:text-foreground"
            >
              Explore Our Work
            </Link>
          </div>
        </motion.div>

        <motion.div
          aria-hidden
          initial={reduce ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.7 }}
          className="pointer-events-none absolute top-16 right-[-8%] hidden h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(41,182,246,0.28),transparent_65%)] md:block"
        />
      </div>
    </section>
  );
}
