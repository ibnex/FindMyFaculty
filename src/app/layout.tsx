import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-serif-editorial",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FindMyFaculty — Find Any Faculty Cabin in Seconds",
    template: "%s | FindMyFaculty",
  },
  description:
    "Locate Alliance University faculty cabins, floors, and tables instantly. Search by name, department, or cabin number — no login required.",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "OE0dzzsMcZVC6-IGerz7_FkfDjShSh38PWAqocDJpMI",
  },
  keywords: [
    "FindMyFaculty",
    "Alliance University faculty cabin",
    "faculty cabin finder",
    "Alliance faculty directory",
    "faculty room number",
  ],
  openGraph: {
    title: "FindMyFaculty — Find Any Faculty Cabin in Seconds",
    description:
      "Instant faculty cabin directory for students. Search by name, department, or cabin number.",
    url: SITE_URL,
    type: "website",
    siteName: "FindMyFaculty",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF6F0] text-[#1C1917] selection:bg-[#FDE2D8] selection:text-[#9A2B16]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
