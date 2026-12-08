import Link from "next/link";

export function VideoDemo() {
  return (
    <section className="bg-primary text-on-primary py-20 sm:py-28 lg:py-32" aria-labelledby="taurai-heading">
      <div className="container-custom">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
              <span className="relative flex h-2 w-2 rounded-full bg-accent-soft" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-accent animate-pulse" aria-hidden="true" />
              </span>
              Real project · System demonstration
            </p>
            <h2 id="taurai-heading" className="mt-5 max-w-xl font-heading text-3xl font-semibold leading-tight text-on-primary sm:text-4xl lg:text-5xl">
              Taurai
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-on-primary/75 sm:text-xl">
              A company research and prospect intelligence system built by Leo Pisha. Taurai takes company names, runs them through a multi-stage research pipeline, and produces researched prospects with verified contacts and traced sources — all shown in the unedited recording below.
            </p>
            <Link href="/portfolio/taurai" className="mt-8 inline-flex items-center border-b border-accent-soft pb-1 text-sm font-semibold text-accent-soft transition-colors hover:text-accent">
              View the full project page <span className="ml-2" aria-hidden="true">&#8594;</span>
            </Link>
          </div>
          <div className="relative aspect-video w-full max-w-3xl mx-auto overflow-hidden bg-on-primary rounded-md border border-white/20 shadow-lg">
            <video
              id="taurai-demo"
              src="/videos/taurai-demo.mp4"
              poster="/videos/taurai-poster.jpg"
              controls
              preload="metadata"
              className="w-full h-full object-cover block"
              aria-label="Taurai company research and prospect intelligence system demonstration"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}
