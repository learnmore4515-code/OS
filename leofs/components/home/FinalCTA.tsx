import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="bg-primary py-20 text-on-primary sm:py-24" aria-labelledby="final-cta-heading">
      <div className="container-custom grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">Start with one process</p>
          <h2 id="final-cta-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-on-primary sm:text-4xl lg:text-5xl">
            Which task is your team still pushing forward by hand?
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-on-primary/65 sm:text-lg">
            Bring us one repetitive workflow. We will map what happens today and identify what can be automated, what needs a human and which systems need to connect.
          </p>
        </div>
        <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex min-h-13 items-center justify-center bg-accent px-7 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
          Discuss your workflow <span className="ml-3" aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
