import type { Metadata } from "next";
import { AuthorityBar } from "@/components/home/AuthorityBar";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Hero } from "@/components/home/Hero";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";
import { Solutions } from "@/components/home/Solutions";

export const metadata: Metadata = {
  title: "Business Automation Consultancy Kenya | Leo Pisha",
  description: "Leo Pisha engineers intelligent automation systems for business operations. Business process automation, AI-powered systems and systems integration for Kenyan and international businesses.",
  alternates: { canonical: "https://www.leopisha.co.ke/" },
  openGraph: {
    title: "Leo Pisha | Business Automation Consultancy",
    description: "Business automation consultancy in Kenya. Intelligent automation systems, AI-powered business systems and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/",
  },
};

export default function HomePage() {
  return <><Hero /><AuthorityBar /><Solutions /><Process /><Testimonials /><FinalCTA /></>;
}
