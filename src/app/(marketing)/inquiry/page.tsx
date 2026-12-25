import type { Metadata } from "next";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Start Your Project",
  description: "Tell RedDrizzle Tech about your website or product goals.",
};

export default function InquiryPage() {
  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Inquiry"
        title="Start your project"
        description="Share goals, constraints, and timeline. Validation runs in the browser and on the API — submissions need Supabase credentials to persist."
      />
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <InquiryForm />
      </div>
    </div>
  );
}
