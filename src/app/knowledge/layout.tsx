import type { Metadata } from "next";

const title = "Methods";
const description = "Borrowed from the greats. Hal Higdon, Pfitzinger, SWAP and Daniels, and how every plan is built.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Vertigo Sport`, description },
  twitter: { card: "summary_large_image", title: `${title} · Vertigo Sport`, description },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
