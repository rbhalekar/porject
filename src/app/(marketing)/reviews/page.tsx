import type { Metadata } from "next";
import { ReviewForm } from "@/components/forms/review-form";
import { PageIntro } from "@/components/ui/page-intro";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Approved client feedback and a form to submit new reviews for moderation.",
};

export const instant = false;


export default async function ReviewsPage() {
  let reviews: Array<{
    id: string;
    author_name: string;
    rating: number;
    body: string;
  }> = [];

  if (hasSupabasePublicEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("reviews")
        .select("id, author_name, rating, body")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      reviews = data ?? [];
    } catch {
      // empty
    }
  }

  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Feedback"
        title="Reviews"
        description="Only approved reviews are shown publicly. New submissions stay pending until moderated."
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate uppercase">
            Approved
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate">
              No approved reviews yet — we do not invent social proof.
            </p>
          ) : (
            <ul className="space-y-6">
              {reviews.map((review) => (
                <li key={review.id} className="border-t border-border pt-4">
                  <p className="text-sm font-semibold text-navy dark:text-foreground">
                    {review.author_name} · {review.rating}/5
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{review.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate uppercase">
            Share feedback
          </h2>
          <ReviewForm />
        </div>
      </div>
    </div>
  );
}
