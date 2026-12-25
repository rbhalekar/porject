import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy policy stub for RedDrizzle Tech.",
};

export default function PrivacyPage() {
  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Legal"
        title="Privacy policy"
        description="Stub policy — replace with counsel-reviewed copy before launch."
      />
      <div className="mx-auto max-w-3xl space-y-4 px-4 text-sm leading-relaxed text-slate sm:px-6">
        <p>
          RedDrizzle Tech collects information you submit through inquiry, appointment,
          contact, and review forms (such as name, email, and message content) to respond
          to your request and operate the business.
        </p>
        <p>
          Form data is stored in our database provider (Supabase). Transactional email may
          be sent via Resend when configured. We do not sell personal information.
        </p>
        <p>
          Contact details for privacy requests will be listed here once a business email is
          published. Until then, use the contact form or Instagram @reddrizzle_tech.
        </p>
      </div>
    </div>
  );
}
