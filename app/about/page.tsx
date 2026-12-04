import type { Metadata } from "next";
import { AboutView } from "@/components/about/about-view";

export const metadata: Metadata = {
  title: "About Us",
  description: "Khurukshetra is building Nepal's esports future with fair competition, public results, and a circuit that reaches beyond Kathmandu.",
};

export default function AboutPage() {
  return <AboutView />;
}
