import type { Metadata } from "next";
import { AppointmentForm } from "@/components/forms/appointment-form";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Book a consultation",
  description: "Book an open consultation slot in Asia/Kolkata time.",
};

export default function AppointmentsPage() {
  return (
    <div className="pb-20">
      <PageIntro
        eyebrow="Appointments"
        title="Book a consultation"
        description="Slots are shown in Asia/Kolkata. Double-booking is blocked at the database layer once Supabase is connected."
      />
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <AppointmentForm />
      </div>
    </div>
  );
}
