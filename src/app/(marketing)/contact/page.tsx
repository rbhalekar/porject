import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact RedDrizzle Tech in Pune, Maharashtra, India.",
};

export default function ContactPage() {
  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Contact"
        title="Get in touch"
        description="Prefer Instagram or the form below. Business email and phone will appear here once published — we do not invent contact details."
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div className="space-y-4 text-sm text-slate">
          <p>
            <span className="font-semibold text-navy dark:text-foreground">Location:</span>{" "}
            Pune, Maharashtra, India
          </p>
          <p>
            <span className="font-semibold text-navy dark:text-foreground">Instagram:</span>{" "}
            <a
              href="https://instagram.com/reddrizzle_tech"
              className="text-accent hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              @reddrizzle_tech
            </a>
          </p>
          <p>
            <span className="font-semibold text-navy dark:text-foreground">Email:</span>{" "}
            Placeholder — set via site settings
          </p>
          <p>
            <span className="font-semibold text-navy dark:text-foreground">Phone / WhatsApp:</span>{" "}
            Placeholder — set via site settings
          </p>
          <p className="text-xs text-slate/80">
            Maps embed placeholder — add `maps_embed_url` when ready.
          </p>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
