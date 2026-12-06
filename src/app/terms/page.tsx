import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of use, data sources, privacy policy, and correction requests for FindMyFaculty.",
};

const SECTIONS = [
  {
    title: "1. Unofficial Student Project",
    body: "FindMyFaculty is an independent project built by a student to help peers locate faculty cabins quickly. It is not owned, operated, endorsed by, or officially connected to Alliance University.",
  },
  {
    title: "2. Data Sources",
    body: "Faculty names, photos, designations, profile summaries, publications, and achievements are compiled from the publicly available Alliance University website. Floor, cabin, and table numbers are maintained by the site administrator. We link directly to the official profile for complete information.",
  },
  {
    title: "3. Accuracy & Disclaimer",
    body: "We work to keep cabin locations accurate, but rooms and seating can change without notice. All information is provided “as is” without any warranty. Please confirm critical details with your department office.",
  },
  {
    title: "4. Respectful & Academic Use",
    body: "Use this directory strictly for legitimate academic purposes such as assignment submissions, project discussions, and academic consultations. Respect faculty office hours and privacy at all times.",
  },
  {
    title: "5. Privacy",
    body: "No student login is required and we do not collect names, roll numbers, or personal contact details. Basic anonymous analytics may be used solely to improve search speed and reliability.",
  },
  {
    title: "6. Corrections & Removal Requests",
    body: "Faculty members or university staff may request an update or complete removal of their listing at any time. Verified requests are acted upon within 7 days.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-8 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to directory
      </Link>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C84B31]">
          Legal &amp; Disclaimer
        </p>
        <h1 className="font-editorial mt-1.5 text-3xl font-bold text-[#1C1917] sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-1.5 text-xs text-[#78716C]">
          Last updated: December 2026
        </p>
      </div>

      <div className="paper-card space-y-5 rounded-2xl p-5 sm:p-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-sm font-bold text-[#1C1917]">
              {section.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#57534E]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
