import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use stub for RedDrizzle Tech.",
};

export default function TermsPage() {
  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Legal"
        title="Terms of use"
        description="Stub terms — replace with counsel-reviewed copy before launch."
      />
      <div className="mx-auto max-w-3xl space-y-4 px-4 text-sm leading-relaxed text-slate sm:px-6">
        <p>
          By using this website you agree to use the forms and content for legitimate
          business inquiries. Do not attempt to abuse booking, inquiry, or review endpoints.
        </p>
        <p>
          Project work is governed by a separate proposal or agreement. Website content is
          provided as-is for informational purposes.
        </p>
        <p>Based in Pune, Maharashtra, India. Operated by RedDrizzle Tech.</p>
      </div>
    </div>
  );
}
