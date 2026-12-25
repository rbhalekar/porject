type PageIntroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6">
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-accent uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-display max-w-3xl text-3xl font-semibold tracking-tight text-navy sm:text-4xl dark:text-foreground">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate">{description}</p>
      ) : null}
    </div>
  );
}
