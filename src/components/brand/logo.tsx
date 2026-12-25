import Link from "next/link";

type LogoProps = {
  className?: string;
  href?: string | null;
  size?: "sm" | "md" | "lg";
};

const sizeClass = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-3xl md:text-5xl",
};

export function Logo({ className = "", href = "/", size = "md" }: LogoProps) {
  const content = (
    <span
      className={`font-display font-semibold tracking-tight text-navy dark:text-foreground ${sizeClass[size]} ${className}`}
    >
      Red<span className="text-brand">Drizzle</span>{" "}
      <span className="font-sans text-[0.72em] font-medium tracking-[0.08em] text-slate uppercase">
        Tech
      </span>
    </span>
  );

  if (href === null || href === undefined) return content;
  return (
    <Link href={href} className="inline-flex items-baseline gap-1 no-underline">
      {content}
    </Link>
  );
}
