import Link from "next/link";

export function VideoDemo() {
  return (
    <section className="border-b border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="demo-heading">
      <div className="container-custom">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-start">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Real work, not illustrations</p>
            <h2 id="demo-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Taurai: company research, as it actually works
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Taurai is a company research and prospect intelligence system built by Leo Pisha. It takes company names, runs them through a multi-stage research pipeline, and produces researched prospects with verified contacts and traced sources.
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              The section below plays the unedited recording of the system in operation — no mockup, no stock interface, no illustrative replacement.
            </p>
            <Link href="/portfolio/taurai" className="mt-8 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent transition-colors hover:text-foreground">
              View the full project page <span className="ml-2" aria-hidden="true">&#8594;</span>
            </Link>
          </div>
          <div className="border border-border rounded-lg overflow-hidden bg-background">
            {/*
              PRIVACY REQUIREMENT (not yet satisfied):
              The source recording (mvp.mp4) contains visible company and personal
              contact information and MUST NOT be published unredacted.
              A privacy-safe, blurred version must be placed at
              /public/videos/taurai-demo.mp4 before this is pushed to production.
              Do not copy the unredacted recording into the public directory.
            */}
            <video
              id="homepage-taurai-demo"
              src="/videos/taurai-demo.mp4"
              controls
              preload="metadata"
              className="w-full h-auto block max-h-[520px] sm:max-h-[600px]"
              aria-label="Taurai company research and prospect intelligence system demonstration"
            >
              Your browser does not support the video tag.
            </video>
            <p className="mt-4 text-sm text-muted-foreground max-w-md">
              Privacy note: the source recording contains company and personal
              contact information. A privacy-safe blurred version is required
              before this video is published. If the video does not appear, the
              redacted recording has not yet been added to the project.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
