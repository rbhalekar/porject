"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { FieldError, FormStatus, Label, TextArea, TextInput } from "./field";

export function ContactForm() {
  const [status, setStatus] = useState<{ tone: "ok" | "error" | "info"; message: string } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(contactSchema) as any,
  });


  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      setStatus({
        tone: "error",
        message: json?.error?.message || "Could not send message.",
      });
      return;
    }
    reset();
    setStatus({ tone: "ok", message: "Message received. We will get back to you." });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="fullName">Full name</Label>
        <TextInput id="fullName" {...register("fullName")} />
        <FieldError message={errors.fullName?.message} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <TextInput id="email" type="email" {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <TextArea id="message" rows={5} {...register("message")} />
        <FieldError message={errors.message?.message} />
      </div>
      {status ? <FormStatus tone={status.tone}>{status.message}</FormStatus> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
