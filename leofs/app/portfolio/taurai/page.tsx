import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Taurai — Company Research & Prospect Intelligence",
  description:
    "Taurai is a company research and prospect intelligence system that brings company research, people and contact discovery, source tracking and saved prospects into one workflow. A real system built by Leo Pisha — shown through an unedited video demonstration.",
  alternates: { canonical: "https://www.leopisha.co.ke/portfolio/taurai" },
  openGraph: {
    title: "Taurai — Company Research & Prospect Intelligence | Leo Pisha",
    description:
      "A real company research and prospect intelligence system built by Leo Pisha, demonstrated in an unedited video. No illustrative diagrams — the actual system, as built.",
    type: "website",
    url: "https://www.leopisha.co.ke/portfolio/taurai",
  },
};

export default function TauraiPortfolioPage() {
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
              Portfolio · Company research & prospect intelligence
            </p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              Taurai
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              A company research and prospect intelligence system that brings company research, people and contact discovery, source tracking and saved prospects into one workflow — so research stops being a series of manual searches across disconnected tools.
            </p>
            <p className="mt-5 text-sm text-on-primary/50">
              Shown here through an unedited video demonstration of the actual system, as built. This is not an illustrative diagram, and no client results, revenue or time-savings figures are claimed.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
                Discuss a research system
              </Link>
              <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">
                See how automation works <span className="ml-2" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="demo-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">The system, as built</p>
            <h2 id="demo-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Watch the actual system in operation
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              The video below is an unedited recording of Taurai being used. It shows real screens, real data and real interaction — no mockups, no stock interface, no illustrative replacement.
            </p>
          </div>

          <div className="mt-12 border border-border rounded-lg overflow-hidden bg-background">
            {/*
              PRIVACY REQUIREMENT (not yet satisfied):
              The source recording (mvp.mp4) contains visible company and personal
              contact information and MUST NOT be published unredacted.
              A privacy-safe, blurred version must be placed at
              /public/videos/taurai-demo.mp4 before this is pushed to production.
              Do not copy the unredacted recording into the public directory.
              Until that file exists, this section falls back to a description.
            */}
            <video
              id="taurai-demo"
              src="/videos/taurai-demo.mp4"
              controls
              preload="metadata"
              poster=""
              className="w-full h-auto block max-h-[640px] sm:max-h-[720px]"
              aria-label="Taurai company research and prospect intelligence system demonstration"
            >
              Your browser does not support the video tag.
            </video>
            <p className="mt-4 text-sm text-muted-foreground">
              Privacy note: the source recording contains company and personal
              contact information. A privacy-safe blurred version is required
              before this video is published. If the video does not appear, the
              redacted recording has not yet been added to the project.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="functionality-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What the system does</p>
            <h2 id="functionality-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Company research and prospect discovery, in one system
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Taurai takes company names as input and produces researched prospects with verified contact information and supporting evidence. Everything shown in the video is real system behaviour, not a mockup.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Company research initiation",
                body: "Start a research job from company names. Progress is tracked per company through each pipeline stage, so you can see where each company stands at a glance.",
              },
              {
                title: "Multi-stage research",
                body: "Research runs through defined stages — company resolution, source discovery, people identification, contact extraction and evidence assessment — rather than one unstructured search.",
              },
              {
                title: "Research history",
                body: "A history of researched companies is maintained, so past work is not lost and can be revisited, filtered and exported.",
              },
              {
                title: "Company profiles",
                body: "Each company gets a profile pulling together what was found — identity, description, location and registration information — with an identity confidence rating.",
              },
              {
                title: "People and contact discovery",
                body: "People associated with each company are discovered, with roles classified by relevance (procurement, contracts, finance, leadership and more). Published contact information is extracted and attributed.",
              },
              {
                title: "Source information",
                body: "Every fact is linked to its source URL with an excerpt and evidence strength, so nothing appears unsourced and every claim can be traced back.",
              },
              {
                title: "Research summaries",
                body: "Each company produces a research summary consolidating findings, people and contacts into one reviewable view.",
              },
              {
                title: "Saved prospects",
                body: "People and companies judged worth pursuing can be saved as prospects, with search, filter and CSV export for outreach.",
              },
            ].map((item) => (
              <article key={item.title} className="border border-border rounded-lg p-6 sm:p-8 hover:border-accent/50 transition-colors">
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="workflow-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Operational workflow</p>
            <h2 id="workflow-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              From company name to saved prospect
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bringing company research and prospect discovery into one system removes the manual coordination between searching, recording and following up.
            </p>
          </div>

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { number: "01", label: "Input company names", detail: "Research jobs are created from company names, with progress tracked per company." },
              { number: "02", label: "Resolve company identity", detail: "Domains are scored by name match, business TLD and title relevance to produce a confident company identity." },
              { number: "03", label: "Discover sources", detail: "Multi-backend search finds official websites, documents, tenders and directories; pages are fetched and readable content extracted." },
              { number: "04", label: "Identify people and roles", detail: "People are discovered from structured data, headings and profile cards, then classified by role relevance." },
              { number: "05", label: "Extract published contacts", detail: "Emails and phones are extracted from visible text and links, attributed to person or company, and normalized." },
              { number: "06", label: "Assess and save", detail: "Every field links to its source with evidence strength. Companies and people can be saved as prospects and exported to CSV." },
            ].map((step) => (
              <li key={step.label} className="border border-border rounded-lg p-6 sm:p-8">
                <p className="text-sm font-semibold tabular-nums text-accent">{step.number}</p>
                <h3 className="mt-2 font-heading text-xl font-semibold text-foreground">{step.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm leading-relaxed text-muted-foreground max-w-2xl">
            People retain control over which companies enter research, which contacts are saved and how the results are used. The system coordinates the work; judgment stays with the team.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-card" aria-labelledby="engineering-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Engineering</p>
            <h2 id="engineering-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              How it is built, concisely
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Only what is supported by the actual implementation is described here.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Frontend",
                body: "Next.js with a React state store (useReducer), automatic job-polling and server-rendered pages.",
              },
              {
                title: "Backend",
                body: "FastAPI with a research orchestrator coordinating the pipeline per company, persistent job state in SQLite.",
              },
              {
                title: "Research pipeline",
                body: "Query planner, multi-backend search, page fetcher (HTTP with Playwright fallback), content extraction, company/person/contact resolution, evidence and deduplication services.",
              },
              {
                title: "Evidence first",
                body: "Every extracted field links to a source URL, excerpt and evidence strength, so findings are traceable rather than asserted.",
              },
              {
                title: "Export",
                body: "CSV export of prospects and companies, with evidence references where available.",
              },
              {
                title: "Security",
                body: "SSRF protection on page fetching, parameterized queries, input validation and no secrets in logs.",
              },
            ].map((item) => (
              <article key={item.title} className="border border-border rounded-lg p-6 sm:p-8">
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 text-on-primary bg-primary" aria-labelledby="status-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">Important context</p>
            <h2 id="status-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-on-primary sm:text-4xl">
              What this demonstration is — and is not
            </h2>
          </div>
          <div className="mt-10 space-y-5 text-on-primary/85">
            <p className="text-base leading-relaxed">
              <strong className="text-on-primary">This is a real system I built, demonstrated through an unedited video recording</strong> — not an illustrative diagram or a fictional case study.
            </p>
            <p className="text-base leading-relaxed">
              The client is not identified here without their permission. No client results, revenue, time-savings or testimonial figures are claimed.
            </p>
            <p className="text-base leading-relaxed">
              This video shows the system as built. It is not described as a live production deployment unless that has been separately verified.
            </p>
            <p className="text-base leading-relaxed">
              The source recording contains company and personal contact information and is not published unredacted. A privacy-safe blurred version is required before this page is pushed to production.
            </p>
          </div>
          <div className="mt-12">
            <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-7 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">
              Discuss a research system <span className="ml-3" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
