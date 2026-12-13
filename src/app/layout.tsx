import type { Metadata } from "next";
import "./globals.css";

const description = "Custom running plans from proven methodologies — Hal Higdon, Pfitzinger, SWAP, Daniels — built straight into Intervals.icu. Plus VertigoMCP, a Claude coach for your training.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.vertigorunning.com"),
  title: {
    default: "DreamLab · Vertigo Sport",
    template: "%s · Vertigo Sport",
  },
  description,
  openGraph: {
    siteName: "Vertigo Sport",
    type: "website",
    locale: "en_US",
    title: "DreamLab · Vertigo Sport",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "DreamLab · Vertigo Sport",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
