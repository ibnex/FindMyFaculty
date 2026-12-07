import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Mail } from "lucide-react";
import {
  getAllFacultySlugs,
  getFacultyBySlug,
  getNearbyFaculty,
} from "@/lib/faculty-service";
import { formatOrdinalFloor } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { FacultyAvatar } from "@/components/faculty/FacultyAvatar";
import { FacultyPhotoViewer } from "@/components/faculty/FacultyPhotoViewer";
import { CabinLocationBox } from "@/components/faculty/CabinLocationBox";
import { ProfileAccordion } from "@/components/faculty/ProfileAccordion";

interface FacultyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllFacultySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: FacultyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const faculty = await getFacultyBySlug(slug);
  if (!faculty) {
    return { title: "Faculty Not Found" };
  }

  const floorLabel = formatOrdinalFloor(faculty.floor);
  const title = faculty.cabin
    ? `${faculty.name} — Cabin ${faculty.cabin}${faculty.floor !== null ? `, ${floorLabel} Floor` : ""}`
    : `${faculty.name} — ${faculty.designation}`;
  const description = faculty.cabin
    ? `Find ${faculty.name} (${faculty.designation}, ${faculty.department}) at ${floorLabel} Floor, Cabin ${faculty.cabin}${faculty.table ? `, Table ${faculty.table}` : ""}.`
    : `${faculty.name}, ${faculty.designation} at Alliance University. View profile, publications, and cabin location on FindMyFaculty.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/faculty/${faculty.slug}`,
    },
    openGraph: {
      title: `${title} | FindMyFaculty`,
      description,
      url: `${SITE_URL}/faculty/${faculty.slug}`,
      type: "profile",
      images: [{ url: faculty.photoUrl, alt: faculty.name }],
    },
  };
}

export default async function FacultyProfilePage({ params }: FacultyPageProps) {
  const { slug } = await params;
  const faculty = await getFacultyBySlug(slug);

  if (!faculty) {
    notFound();
  }

  const nearby = await getNearbyFaculty(faculty.floor, faculty.slug, 5);
  const floorLabel = formatOrdinalFloor(faculty.floor);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: faculty.name,
    jobTitle: faculty.designation,
    email: `mailto:${faculty.email}`,
    worksFor: {
      "@type": "CollegeOrUniversity",
      name: "Alliance University",
    },
    workLocation: {
      "@type": "Place",
      name: `${floorLabel} Floor, Cabin ${faculty.cabin}, Table ${faculty.table}`,
    },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-8 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C] hover:text-[#1C1917] sm:text-sm transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to directory
      </Link>

      {/* Top Editorial Profile Banner: Identity (with Email) + Option 5 Cabin Location Box */}
      <section className="paper-card grid grid-cols-1 gap-5 rounded-3xl p-4 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="flex items-start gap-4 lg:col-span-7 lg:items-center lg:gap-5">
          <FacultyPhotoViewer
            thumbSrc={faculty.photoUrl}
            fullSrc={faculty.fullPhotoUrl}
            name={faculty.name}
            designation={faculty.designation}
          />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#FCECE8] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6361F]">
              {faculty.designation}
            </span>
            <h1 className="font-editorial mt-1.5 text-2xl font-bold leading-tight text-[#1C1917] sm:text-3xl">
              {faculty.name}
            </h1>
            <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
              {faculty.department} ·{" "}
              <span className="text-[#78716C]">{faculty.school}</span>
            </p>
            {faculty.email && (
              <a
                href={`mailto:${faculty.email}`}
                className="mt-2 inline-flex items-center gap-1.5 break-all text-xs font-medium text-[#C84B31] hover:underline sm:text-sm"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>{faculty.email}</span>
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <CabinLocationBox
            name={faculty.name}
            floor={faculty.floor}
            cabin={faculty.cabin}
            table={faculty.table}
          />
        </div>
      </section>

      {/* Lower Balanced 2-Column Editorial Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Main Column: About + Publications Dropdown + Achievements Dropdown */}
        <div className="space-y-4 lg:col-span-8">
          <section className="paper-card rounded-2xl p-4 sm:p-6">
            <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C84B31]">
              About
            </h2>
            <p className="text-sm leading-relaxed text-[#44403C]">
              {faculty.about}
            </p>
            <a
              href={faculty.officialProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#C84B31] hover:underline"
            >
              <span>View full profile on alliance.edu.in</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </section>

          <ProfileAccordion
            publications={faculty.publications}
            achievements={faculty.achievements}
          />
        </div>

        {/* Side Rail: Also on this floor + Phase 2 preview note */}
        <aside className="space-y-4 lg:col-span-4">
          {nearby.length > 0 && (
            <section className="paper-card rounded-2xl p-4 sm:p-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                Also on {floorLabel} floor
              </h2>
              <p className="mt-0.5 mb-3 text-xs text-[#A8A29E]">
                If the cabin is empty, you can ask a neighbour.
              </p>
              <div className="space-y-2">
                {nearby.map((peer) => (
                  <Link
                    key={peer.id}
                    href={`/faculty/${peer.slug}`}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E7DFD5] bg-[#FAF6F0] p-2 hover:border-[#C84B31] hover:bg-[#F5EFE6] transition-colors"
                  >
                    <FacultyAvatar
                      src={peer.photoUrl}
                      name={peer.name}
                      sizeClass="h-9 w-9"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-[#1C1917]">
                        {peer.name}
                      </div>
                      <div className="truncate text-[11px] text-[#78716C]">
                        {peer.department}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#C84B31]">
                      {peer.cabin}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="rounded-2xl border border-dashed border-[#D6CCC2] bg-[#FAF6F0] p-4 text-center text-xs text-[#78716C]">
            Timetable-based &ldquo;In class / In cabin&rdquo; status coming in
            Phase 2
          </div>
        </aside>
      </div>
    </div>
  );
}
