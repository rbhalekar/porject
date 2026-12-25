"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  inquiryCreateSchema,
  type InquiryCreateInput,
} from "@/lib/validations/inquiry";
import { FieldError, FormStatus, Label, TextArea, TextInput } from "./field";

export function InquiryForm() {
  const [status, setStatus] = useState<{ tone: "ok" | "error" | "info"; message: string } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryCreateInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(inquiryCreateSchema) as any,
    defaultValues: { source: "web" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, source: values.source || "web" }),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      setStatus({
        tone: "error",
        message: json?.error?.message || "Could not submit inquiry.",
      });
      return;
    }
    reset({ source: "web" });
    setStatus({
      tone: "ok",
      message: "Thanks — your inquiry was received. We will follow up soon.",
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="fullName">Full name</Label>
        <TextInput id="fullName" {...register("fullName")} autoComplete="name" />
        <FieldError message={errors.fullName?.message} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <TextInput id="email" type="email" {...register("email")} autoComplete="email" />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="phone">Phone (optional)</Label>
          <TextInput id="phone" {...register("phone")} autoComplete="tel" />
          <FieldError message={errors.phone?.message} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="company">Company (optional)</Label>
          <TextInput id="company" {...register("company")} />
          <FieldError message={errors.company?.message} />
        </div>
        <div>
          <Label htmlFor="budgetRange">Budget range (optional)</Label>
          <TextInput id="budgetRange" placeholder="e.g. ₹50k–₹1.5L" {...register("budgetRange")} />
          <FieldError message={errors.budgetRange?.message} />
        </div>
      </div>
      <div>
        <Label htmlFor="message">Project details</Label>
        <TextArea id="message" rows={5} {...register("message")} />
        <FieldError message={errors.message?.message} />
      </div>
      {status ? <FormStatus tone={status.tone}>{status.message}</FormStatus> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
