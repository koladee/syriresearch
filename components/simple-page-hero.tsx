type SimplePageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function SimplePageHero({
  eyebrow,
  title,
  description,
}: SimplePageHeroProps) {
  return (
    <section className="rounded-[2rem] bg-white p-8 shadow-panel sm:p-12">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
      <h1 className="mt-4 font-display text-4xl leading-tight text-accent sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{description}</p>
    </section>
  );
}
