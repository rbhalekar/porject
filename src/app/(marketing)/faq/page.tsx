import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about RedDrizzle Tech.",
};

export const instant = false;


const fallbackFaqs = [
  {
    question: "What services do you offer?",
    answer:
      "Custom website design, full-stack development, redesigns, care plans, and on-page SEO foundations.",
  },
  {
    question: "How do I book a consultation?",
    answer:
      "Use the Appointments page to pick an open slot in Asia/Kolkata time.",
  },
  {
    question: "Where are you based?",
    answer: "Pune, Maharashtra, India.",
  },
  {
    question: "How can I contact you?",
    answer:
      "Reach us via the contact or inquiry forms, or message @reddrizzle_tech on Instagram.",
  },
];

export default async function FaqPage() {
  let faqs = fallbackFaqs;

  if (hasSupabasePublicEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("faqs")
        .select("question, answer")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      if (data?.length) faqs = data;
    } catch {
      // keep fallback
    }
  }

  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="FAQ"
        title="Questions, answered"
        description="Straight answers about working with RedDrizzle Tech."
      />
      <dl className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
        {faqs.map((faq) => (
          <div key={faq.question} className="border-t border-border pt-5">
            <dt className="text-base font-semibold text-navy dark:text-foreground">
              {faq.question}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate">{faq.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
