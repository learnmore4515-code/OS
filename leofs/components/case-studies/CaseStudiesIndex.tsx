import Link from "next/link";

export function CaseStudiesIndex() {
  return (
    <section className="bg-background py-24 pt-32" aria-labelledby="work-heading">
      <div className="container-custom">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Work and examples</p>
          <h1 id="work-heading" className="mt-6 font-heading text-4xl font-semibold leading-tight text-foreground sm:text-5xl">See the kinds of workflows we design.</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">We do not present conceptual examples as client results. Public client case studies will be added when real engagements can be documented with permission. In the meantime, you can inspect illustrative workflows and how each one handles the next step.</p>
        </div>
        <div className="mt-12 grid gap-5 border-y border-border py-8 md:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Illustrative examples</p><h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">Document collection, request routing and approvals.</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Each walkthrough explains the trigger, the automated actions, the exception path and what remains under human control.</p></div>
          <div className="flex items-end md:justify-end"><Link href="/workflows" className="inline-flex items-center justify-center bg-primary px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Explore workflow examples <span className="ml-3" aria-hidden="true">↗</span></Link></div>
        </div>
        <div className="mt-8"><Link href="/services" className="text-sm font-semibold text-accent hover:text-foreground">Explore services →</Link></div>
      </div>
    </section>
  );
}
