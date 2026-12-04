const engineeringStandards = [
  {
    number: "01",
    title: "It starts by itself",
    body: "A new form, email, uploaded document or record can trigger the workflow. Your team should not need to open a dashboard and press a button to make routine work happen.",
  },
  {
    number: "02",
    title: "It handles the next steps",
    body: "The system checks information, applies agreed rules, updates connected tools, sends follow-ups and routes exceptions to a person.",
  },
  {
    number: "03",
    title: "You can see what happened",
    body: "Execution history, alerts and recovery paths make the process observable. Human decisions remain with the people authorised to make them.",
  },
];

export function Testimonials() {
  return (
    <section className="bg-background py-20 sm:py-24" aria-labelledby="standards-heading">
      <div className="container-custom">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">How we engineer</p>
            <h2 id="standards-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Automation means the process runs, not just that the screen looks clever.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              We design around the operational workflow first. A control panel is added only when people need a place to review, approve or monitor work.
            </p>
          </div>
          <div className="border-t border-border">
            {engineeringStandards.map((item) => (
              <article key={item.number} className="grid gap-3 border-b border-border py-6 sm:grid-cols-[3rem_0.7fr_1.3fr] sm:gap-6">
                <p className="text-sm font-semibold tabular-nums text-accent">{item.number}</p>
                <h3 className="font-heading text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
