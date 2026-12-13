import type { Metadata } from "next";

const title = "Connect Claude";
const description = "Plug your Intervals.icu into Claude with VertigoMCP — a running coach that reads your training, checks readiness, and builds plans on your calendar.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
