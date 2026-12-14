export type CareerStage =
  | "school"
  | "college"
  | "fresher"
  | "graduate"
  | "intern"
  | "experienced"
  | "changer"
  | "freelancer"
  | "other";

export type ApplicationType =
  | "internship"
  | "fulltime"
  | "parttime"
  | "trainee"
  | "freelance"
  | "academic";

export type ExperienceLevel = "none" | "academic" | "internship" | "lt1" | "1to3" | "3to5" | "gt5";

export type TemplateId = "classic" | "modern" | "technical" | "student" | "professional";
export type PageSize = "A4" | "Letter";

export type SectionKey =
  | "summary"
  | "skills"
  | "experience"
  | "internships"
  | "education"
  | "projects"
  | "certifications"
  | "coursework"
  | "achievements"
  | "leadership"
  | "volunteer"
  | "publications"
  | "languages"
  | "services"
  | "availability"
  | "custom";

/** Dates are stored as "YYYY-MM" strings (from <input type="month">) or "". */
export interface WorkEntry {
  id: string;
  title: string;
  org: string;
  location: string;
  type: string;
  start: string;
  end: string;
  current: boolean;
  /** One bullet per line. */
  bullets: string;
  tools: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  start: string;
  end: string;
  expected: boolean;
  grade: string;
  details: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  role: string;
  link: string;
  start: string;
  end: string;
  tech: string;
  bullets: string;
}

export interface CertEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
}

export interface SimpleEntry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
}

export interface Availability {
  preferredLocation: string;
  workMode: "" | "remote" | "hybrid" | "onsite";
  earliestStart: string;
  preferredEnd: string;
  duration: string;
  schedule: string;
}

export interface Resume {
  id: string;
  title: string;
  targetRole: string;
  careerStage: CareerStage;
  applicationType: ApplicationType;
  experienceLevel: ExperienceLevel;
  jobDescription: string;
  template: TemplateId;
  pageSize: PageSize;
  createdAt: string;
  updatedAt: string;
  contact: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    website: string;
  };
  headline: string;
  summary: string;
  technicalSkills: string;
  softSkills: string;
  experience: WorkEntry[];
  internships: WorkEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  certifications: CertEntry[];
  coursework: string;
  achievements: SimpleEntry[];
  leadership: SimpleEntry[];
  volunteer: SimpleEntry[];
  publications: SimpleEntry[];
  languages: string;
  services: string;
  previousCareer: string;
  transferableSkills: string;
  availability: Availability;
  showAvailability: boolean;
  customTitle: string;
  custom: SimpleEntry[];
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
}
