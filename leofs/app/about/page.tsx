import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";
export const metadata: Metadata = {
  title: "About the Automation Consultancy",
  description: "Learn how Leo Pisha approaches business automation: understand the operation, engineer the workflow, validate the system and make it operable.",
  alternates: { canonical: "https://www.leopisha.co.ke/about" },
  openGraph: {
    title: "About Leo Pisha | Automation Consultancy",
    description: "An engineering-led approach to business process automation and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/about",
  },
};
export default function AboutRoute() { return <AboutPage />; }
