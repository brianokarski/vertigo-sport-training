import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { HeroSection } from "@/components/home/HeroSection";
import { PlannerSection } from "@/components/home/PlannerSection";
import { SchoolsSection } from "@/components/home/SchoolsSection";
import { SayHeySection } from "@/components/home/SayHeySection";
import { StartTodaySection } from "@/components/home/StartTodaySection";
import { WatchSection } from "@/components/home/WatchSection";

const title = "Vertigo Sport";
const description =
  "The dream is just the beginning. Pick your race date and your plan, and Vertigo writes it for you, synced straight to Intervals.icu and your watch.";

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
        <PlannerSection />
        <WatchSection />
        <SchoolsSection />
        <SayHeySection />
        <StartTodaySection />
      </main>
      <SiteFooter dark />
    </>
  );
}
