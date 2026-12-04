const frictionPoints = [
  { number: "01", title: "Document chasing", description: "Knowing what is missing, reminding the right person and checking what has arrived." },
  { number: "02", title: "Repeated data entry", description: "Moving the same information between forms, email, spreadsheets and business systems." },
  { number: "03", title: "Approvals and handoffs", description: "Keeping requests moving when the next step depends on someone remembering to act." },
  { number: "04", title: "Disconnected tools", description: "Making different applications share the information needed to complete the work." },
];

export function AuthorityBar() {
  return (
    <section className="border-b border-border bg-background py-16 sm:py-20" aria-labelledby="friction-heading">
      <div className="container-custom">
        <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Where we start</p>
            <h2 id="friction-heading" className="mt-5 max-w-lg font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              We remove the manual work between one step and the next.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              The first conversation is about the process that keeps getting stuck, not which AI tool to buy.
            </p>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {frictionPoints.map((point) => (
              <article key={point.number} className="border-t border-border py-5">
                <p className="text-xs font-semibold tabular-nums text-accent">{point.number}</p>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-foreground">{point.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{point.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
