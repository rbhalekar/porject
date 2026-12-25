import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Label({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-navy dark:text-foreground">
      {children}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none ring-accent/30 transition placeholder:text-slate/60 focus:ring-2 dark:bg-card dark:text-foreground ${props.className || ""}`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none ring-accent/30 transition placeholder:text-slate/60 focus:ring-2 dark:bg-card dark:text-foreground ${props.className || ""}`}
    />
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-brand">{message}</p>;
}

export function FormStatus({
  tone,
  children,
}: {
  tone: "ok" | "error" | "info";
  children: React.ReactNode;
}) {
  const styles =
    tone === "ok"
      ? "bg-blue-soft text-navy"
      : tone === "error"
        ? "bg-red-soft text-brand"
        : "bg-surface text-slate";
  return <div className={`rounded-md px-3 py-2 text-sm ${styles}`}>{children}</div>;
}
