import Link from "next/link";

const flow = [
  {
    number: "01",
    label: "Request arrives",
    detail: "A new client request comes in by form, email or document upload.",
  },
  {
    number: "02",
    label: "Information is captured",
    detail: "Details and attached documents are recorded against the case, ready to be acted on.",
  },
  {
    number: "03",
    label: "Validated and processed",
    detail: "Required fields and documents are checked against your rules before anything moves forward.",
  },
  {
    number: "04",
    label: "Applications are updated",
    detail: "Connected tools receive the status and details automatically — no re-typing or duplicate entry.",
  },
  {
    number: "05",
    label: "Human approval",
    detail: "Exceptions and sensitive decisions are routed to a person. People stay in control of the calls that matter.",
  },
  {
    number: "06",
    label: "Outcome is recorded",
    detail: "The result is saved and the requester is notified, so nothing is lost or forgotten.",
  },
  {
    number: "07",
    label: "Exceptions handled",
    detail: "Failed steps are retried and anything unresolved is flagged for attention. The process is observable and recoverable.",
  },
];

export function Hero() {
  return (
    <section className="bg-primary pb-20 pt-32 text-on-primary sm:pt-36 lg:pb-28 lg:pt-40" aria-labelledby="hero-heading">
      <div className="container-custom relative">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(350px,0.92fr)] lg:items-center">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
              Business automation consultancy · Nairobi, Kenya
            </p>
            <h1 id="hero-heading" className="mt-7 max-w-3xl font-heading text-4xl font-semibold leading-[1.04] tracking-tight text-on-primary sm:text-5xl lg:text-[4.35rem]">
              Make your business operations run with less manual work.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-on-primary/75 sm:text-xl">
              Leo Pisha is an industry-independent business automation consultancy based in Nairobi, Kenya. We design and build automation systems that connect your tools, move information between teams, and handle repetitive operational work reliably — with people staying in control of the decisions that matter.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex min-h-13 items-center justify-center bg-accent px-7 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
                Discuss an Automation Project
              </Link>
              <Link href="/workflows" className="inline-flex min-h-13 items-center justify-center border border-white/25 px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">
                See How Automation Works <span className="ml-3" aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-xs font-medium uppercase tracking-[0.12em] text-on-primary/55">
              <span>Business automation Kenya</span>
              <span>Business process automation Kenya</span>
              <span>Workflow automation Nairobi</span>
              <span>Systems integration</span>
            </div>
          </div>

          <aside className="border border-white/15 bg-primary p-6 sm:p-8" aria-label="Illustrative workflow demonstration">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-accent-soft">How automation works</p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-on-primary sm:text-3xl">One request, handled end to end</h2>
              </div>
              <span className="shrink-0 border border-white/20 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-on-primary/55">Illustrative</span>
            </div>
            <ol className="mt-6 space-y-5">
              {flow.map((step, index) => (
                <li key={step.number} className="grid grid-cols-[2rem_1fr] gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center border border-accent/60 text-xs font-semibold text-accent-soft">{step.number}</span>
                    {index < flow.length - 1 && <span className="mt-2 w-px flex-1 bg-white/20" aria-hidden="true" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-on-primary">{step.label}</p>
                    <p className="mt-1 text-sm leading-relaxed text-on-primary/55">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-white/15 pt-4 text-xs leading-relaxed text-on-primary/40">
              This is an illustrative workflow demonstration showing the kind of automation we design. It is not a claim of a deployed client system or measured results.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
