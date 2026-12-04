import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you're looking for doesn't exist.",
};

export default function NotFound() {
  return (
    <section className="section-padding bg-background">
      <div className="container-custom">
        <div className="max-w-2xl mx-auto text-center">
          <div className="section-kicker">Page not found</div>
          <h1 className="mt-6 font-heading text-4xl leading-tight text-foreground sm:text-5xl">
            We couldn't find that page
          </h1>
          <p className="mt-5 max-w-md mx-auto section-body text-muted-foreground">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="inline-flex items-center justify-center px-8 py-3.5 bg-primary text-on-primary rounded-2xl font-medium hover:bg-primary/90 transition-colors">
              Back to homepage
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
