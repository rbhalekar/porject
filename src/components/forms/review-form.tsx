"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reviewCreateSchema, type ReviewCreateInput } from "@/lib/validations/review";
import { FieldError, FormStatus, Label, TextArea, TextInput } from "./field";

export function ReviewForm() {
  const [status, setStatus] = useState<{ tone: "ok" | "error" | "info"; message: string } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewCreateInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(reviewCreateSchema) as any,
    defaultValues: { rating: 5 },
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        rating: Number(values.rating),
      }),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      setStatus({
        tone: "error",
        message: json?.error?.message || "Could not submit review.",
      });
      return;
    }
    reset({ rating: 5 });
    setStatus({
      tone: "ok",
      message: "Thanks — your feedback is pending moderation and will not appear until approved.",
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="authorName">Your name</Label>
        <TextInput id="authorName" {...register("authorName")} />
        <FieldError message={errors.authorName?.message} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="authorEmail">Email (optional)</Label>
          <TextInput id="authorEmail" type="email" {...register("authorEmail")} />
          <FieldError message={errors.authorEmail?.message} />
        </div>
        <div>
          <Label htmlFor="rating">Rating</Label>
          <select
            id="rating"
            className="w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm dark:bg-card"
            {...register("rating")}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
          <FieldError message={errors.rating?.message} />
        </div>
      </div>
      <div>
        <Label htmlFor="body">Your feedback</Label>
        <TextArea id="body" rows={5} {...register("body")} />
        <FieldError message={errors.body?.message} />
      </div>
      {status ? <FormStatus tone={status.tone}>{status.message}</FormStatus> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : "Submit review"}
      </button>
    </form>
  );
}
