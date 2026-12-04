import Link from "next/link";

const flow = [
  { number: "01", label: "Request arrives", detail: "A form, email, upload or new record starts the process." },
  { number: "02", label: "Information is checked", detail: "Required fields and documents are validated against your rules." },
  { number: "03", label: "Next steps happen", detail: "Reminders, tasks and system updates run automatically." },
  { number: "04", label: "Exceptions reach a person", detail: "Unclear or incomplete cases are routed for review." },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary pb-20 pt-32 text-on-primary sm:pt-36 lg:pb-28 lg:pt-40" aria-labelledby="hero-heading">
      <div className="absolute inset-0 opacity-25 premium-grid" aria-hidden="true" />
      <div className="container-custom relative">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(350px,0.92fr)] lg:items-center">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Business operations automation</p>
            <h1 id="hero-heading" className="mt-7 max-w-3xl font-heading text-4xl font-semibold leading-[1.04] tracking-tight text-on-primary sm:text-5xl lg:text-[4.35rem]">
              Stop chasing documents, updates and approvals by hand.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-on-primary/75 sm:text-xl">
              Leo Pisha builds automation systems that collect information, check what is missing, trigger follow-ups, route approvals and keep your existing business tools in sync.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex min-h-13 items-center justify-center bg-accent px-7 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
                Discuss a workflow
              </Link>
              <Link href="/workflows" className="inline-flex min-h-13 items-center justify-center border border-white/25 px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">
                See example workflows <span className="ml-3" aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-xs font-medium uppercase tracking-[0.12em] text-on-primary/55">
              <span>Built around your current tools</span>
              <span>Human review for exceptions</span>
              <span>Visible execution and handover</span>
            </div>
          </div>

          <aside className="border border-white/15 bg-[#17232D] p-6 sm:p-8" aria-label="Illustrative document follow-up workflow">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-soft">Example workflow</p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-on-primary sm:text-3xl">Document follow-up</h2>
              </div>
              <span className="shrink-0 border border-white/20 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-on-primary/55">Illustrative</span>
            </div>
            <ol className="mt-6">
              {flow.map((step, index) => (
                <li key={step.number} className="grid grid-cols-[2rem_1fr] gap-4 pb-5 last:pb-0">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center border border-accent/60 text-xs font-semibold text-accent-soft">{step.number}</span>
                    {index < flow.length - 1 && <span className="mt-2 w-px flex-1 bg-white/20" aria-hidden="true" />}
                  </div>
                  <div className="pb-1">
                    <p className="text-sm font-semibold text-on-primary">{step.label}</p>
                    <p className="mt-1 max-w-sm text-sm leading-relaxed text-on-primary/55">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-white/15 pt-4 text-xs leading-relaxed text-on-primary/40">
              A conceptual example of the kind of workflow we design. It is not a claim of a deployed client system.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
