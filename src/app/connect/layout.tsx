import type { Metadata } from "next";

const title = "Connect Claude";
const description = "Connect to the Vertigo MCP. A coach that reads your training and builds workouts on your calendar, synced to Intervals.icu and your Garmin or Coros.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
