import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { SchoolsSection } from "@/components/home/SchoolsSection";
import { SayHeySection } from "@/components/home/SayHeySection";
import { StartTodaySection } from "@/components/home/StartTodaySection";

const title = "DreamLab · Vertigo Sport";
const description =
  "The dream is always the same. Wake up and chase it. DreamLab writes your plan for you, synced to Intervals.icu and pushed to your watch.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Home() {
  return (
    <>
      <main className="overflow-x-clip bg-white">
        <HeroSection />
        <SchoolsSection />
        <SayHeySection />
        <StartTodaySection />
      </main>
      <SiteFooter />
    </>
  );
}
