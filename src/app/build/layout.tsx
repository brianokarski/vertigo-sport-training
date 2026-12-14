import type { Metadata } from "next";

const title = "Training Planner";
const description = "Pick your poison. Hal Higdon, Pfitzinger, SWAP or Daniels plans, synced to Intervals.icu and pushed to your watch.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
