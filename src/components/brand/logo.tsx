import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  className?: string;
  href?: string | null;
  /** Visual size of the brand mark */
  size?: "sm" | "md" | "lg";
  /** Prefer full WebP for hero; sm WebP for nav */
  priority?: boolean;
};

const sizeMap = {
  sm: { width: 160, height: 160, className: "h-11 w-11 sm:h-12 sm:w-12" },
  md: { width: 220, height: 220, className: "h-16 w-16" },
  lg: {
    width: 560,
    height: 560,
    className: "h-36 w-36 sm:h-44 sm:w-44 md:h-52 md:w-52",
  },
};

export function Logo({
  className = "",
  href = "/",
  size = "md",
  priority = false,
}: LogoProps) {
  const dims = sizeMap[size];
  const src =
    size === "lg" ? "/brand/reddrizzle-logo.webp" : "/brand/reddrizzle-logo-sm.webp";

  const content = (
    <Image
      src={src}
      alt="RedDrizzle Tech"
      width={dims.width}
      height={dims.height}
      priority={priority}
      className={`${dims.className} object-contain ${className}`}
    />
  );

  if (href === null || href === undefined) {
    return <span className="inline-flex shrink-0">{content}</span>;
  }

  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center no-underline"
      aria-label="RedDrizzle Tech home"
    >
      {content}
    </Link>
  );
}
