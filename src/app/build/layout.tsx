import type { Metadata } from "next";

const title = "Plan Builder";
const description = "Custom running plans from proven methodologies — Hal Higdon, Pfitzinger, SWAP, Daniels — built straight into Intervals.icu.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
