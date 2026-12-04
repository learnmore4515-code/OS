import type { Metadata } from "next";
import { AuthorityBar } from "@/components/home/AuthorityBar";
import { FeaturedCaseStudies } from "@/components/home/FeaturedCaseStudies";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Hero } from "@/components/home/Hero";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";

export const metadata: Metadata = {
  title: "AI Automation Consultancy for Business Operations",
  description: "Leo Pisha engineers workflow automation, intelligent document processing and systems integration to reduce manual operational work.",
  alternates: { canonical: "https://www.leopisha.co.ke/" },
  openGraph: {
    title: "Leo Pisha | AI Automation Consultancy",
    description: "Automation systems engineered around real business operations.",
    type: "website",
    url: "https://www.leopisha.co.ke/",
  },
};

export default function HomePage() {
  return <><Hero /><AuthorityBar /><FeaturedCaseStudies /><Process /><Testimonials /><FinalCTA /></>;
}
