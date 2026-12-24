import type { Metadata } from "next";
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/utils";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-ibm-plex-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Tanwar & Co. — Independent Strategy & Operations Advisory",
    template: "%s | Tanwar & Co.",
  },
  description:
    "Partner-led advisory for mid-market businesses across unit economics, operations, B2B pricing, and pragmatic systems architecture. New Delhi NCR & Remote.",
  keywords: [
    "business consulting India",
    "operations advisory",
    "unit economics consulting",
    "B2B pricing strategy",
    "working capital turnaround",
    "systems advisory",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Tanwar & Co.",
    title: "Tanwar & Co. — Independent Strategy & Operations Advisory",
    description:
      "Fixed-scope advisory grounded in transaction-level numbers for founder-led and mid-market companies.",
    images: [{ url: "/images/hero-office.jpg", width: 1408, height: 768, alt: "Tanwar & Co. conference room" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tanwar & Co. — Strategy & Operations Advisory",
    description:
      "Independent consulting on margin discipline, operations, pricing, and systems architecture.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
