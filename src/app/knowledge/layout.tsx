import type { Metadata } from "next";

const title = "Knowledge Base";
const description = "How DreamLab works: training methodologies (Hal Higdon, Pfitzinger, SWAP, Daniels), workout formats, and the VertigoMCP coach.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
