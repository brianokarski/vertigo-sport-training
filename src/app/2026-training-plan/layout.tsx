import type { Metadata } from "next";

const title = "Sample Plan: Base → Race";
const description = "A 32-week sample plan: Pfitzinger base building into a 50-mile trail ultra, with every workout laid out week by week.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
