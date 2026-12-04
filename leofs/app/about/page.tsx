import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";
export const metadata: Metadata = {
  title: "About Leo Pisha | Business Automation Consultancy",
  description: "Leo Pisha is a business automation consultancy based in Kenya, engineering intelligent automation systems for business operations across industries.",
  alternates: { canonical: "https://www.leopisha.co.ke/about" },
  openGraph: {
    title: "About Leo Pisha | Business Automation Consultancy",
    description: "An engineering-led approach to business process automation, AI-powered systems and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/about",
  },
};
export default function AboutRoute() { return <AboutPage />; }
