import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="inline-flex rounded-md bg-white p-1.5">
            <Logo href="/" size="sm" />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">

            We build websites that grow businesses online. Based in Pune, Maharashtra,
            India.
          </p>
          <p className="text-sm text-white/70">
            Instagram:{" "}
            <a
              className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
              href="https://instagram.com/reddrizzle_tech"
              target="_blank"
              rel="noopener noreferrer"
            >
              @reddrizzle_tech
            </a>
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">
            Explore
          </p>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link href="/services">Services</Link>
            </li>
            <li>
              <Link href="/projects">Projects</Link>
            </li>
            <li>
              <Link href="/inquiry">Inquiry</Link>
            </li>
            <li>
              <Link href="/appointments">Appointments</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">
            Company
          </p>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link href="/contact">Contact</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
          </ul>
          <p className="mt-6 text-xs text-white/45">
            Email &amp; phone: placeholders — set via site settings when available.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/45 sm:px-6">
          © RedDrizzle Tech. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
