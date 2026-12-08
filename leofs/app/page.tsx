import type { Metadata } from "next";
import { AuthorityBar } from "@/components/home/AuthorityBar";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Hero } from "@/components/home/Hero";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";
import { Solutions } from "@/components/home/Solutions";
import { VideoDemo } from "@/components/home/VideoDemo";

export const metadata: Metadata = {
  title: "Business Automation Company Kenya | Leo Pisha",
  description: "Leo Pisha is a business automation company in Kenya. We design and build automation systems that connect your tools, move information between teams and handle repetitive operational work reliably — business process automation, systems integration and custom automation engineering.",
  alternates: { canonical: "https://www.leopisha.co.ke/" },
  openGraph: {
    title: "Leo Pisha | Business Automation Consultancy",
    description: "Business automation consultancy in Kenya. Intelligent automation systems, AI-powered business systems and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/",
  },
};

export default function HomePage() {
  return <><Hero /><VideoDemo /><AuthorityBar /><Solutions /><Process /><Testimonials /><FinalCTA /></>;
}
