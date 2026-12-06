import { getAllFacultySummaries } from "@/lib/faculty-service";
import { FacultyDirectory } from "@/components/faculty/FacultyDirectory";

export default async function HomePage() {
  const faculty = await getAllFacultySummaries();
  return <FacultyDirectory faculty={faculty} />;
}
