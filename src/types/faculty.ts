export interface Publication {
  title: string;
  venue: string;
  year: string;
  url?: string;
}

export interface Faculty {
  id: string;
  slug: string;
  name: string;
  designation: string;
  department: string;
  school: string;
  email: string;
  photoUrl: string;
  fullPhotoUrl?: string;
  floor: number | null;
  cabin: string;
  table: string;
  about: string;
  officialProfileUrl: string;
  publications: Publication[];
  achievements: string[];
}

export interface FacultySummary {
  id: string;
  slug: string;
  name: string;
  designation: string;
  department: string;
  school: string;
  photoUrl: string;
  floor: number | null;
  cabin: string;
}

export interface SearchResult {
  exact: FacultySummary[];
  fuzzy: FacultySummary[];
}
