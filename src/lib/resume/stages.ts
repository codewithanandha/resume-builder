import type { ApplicationType, CareerStage, ExperienceLevel, Resume, SectionKey, TemplateId } from "./types";

export const CAREER_STAGES: { value: CareerStage; label: string }[] = [
  { value: "school", label: "School student" },
  { value: "college", label: "College student" },
  { value: "fresher", label: "Fresher with no work experience" },
  { value: "graduate", label: "Recent graduate" },
  { value: "intern", label: "Internship applicant" },
  { value: "experienced", label: "Experienced professional" },
  { value: "changer", label: "Career changer" },
  { value: "freelancer", label: "Freelancer" },
  { value: "other", label: "Other" },
];

export const APPLICATION_TYPES: { value: ApplicationType; label: string }[] = [
  { value: "internship", label: "Internship" },
  { value: "fulltime", label: "Full-time job" },
  { value: "parttime", label: "Part-time job" },
  { value: "trainee", label: "Graduate trainee program" },
  { value: "freelance", label: "Freelance opportunity" },
  { value: "academic", label: "Academic opportunity" },
];

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: "none", label: "No professional experience" },
  { value: "academic", label: "Academic projects only" },
  { value: "internship", label: "Internship experience" },
  { value: "lt1", label: "Less than one year" },
  { value: "1to3", label: "One to three years" },
  { value: "3to5", label: "Three to five years" },
  { value: "gt5", label: "More than five years" },
];

export const COMMON_ROLES = [
  "Software Developer", "Web Developer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Mobile App Developer", "Network Engineer", "System Administrator", "IT Support Engineer", "Cloud Engineer",
  "DevOps Engineer", "Data Analyst", "Data Scientist", "Machine Learning Engineer", "Cybersecurity Analyst",
  "QA Engineer", "UI/UX Designer", "Graphic Designer", "Product Manager", "Project Manager",
  "Business Analyst", "Marketing Executive", "Digital Marketing Specialist", "Content Writer", "Sales Executive",
  "Customer Support Executive", "Accountant", "Financial Analyst", "HR Executive", "Operations Executive",
  "Mechanical Engineer", "Civil Engineer", "Electrical Engineer", "Teacher", "Research Assistant",
];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: "Summary",
  skills: "Skills",
  experience: "Work Experience",
  internships: "Internships",
  education: "Education",
  projects: "Projects",
  certifications: "Certifications",
  coursework: "Relevant Coursework",
  achievements: "Achievements & Awards",
  leadership: "Leadership & Activities",
  volunteer: "Volunteer Experience",
  publications: "Publications",
  languages: "Languages",
  services: "Services",
  availability: "Availability",
  custom: "Custom Section",
};

const ENTRY_LEVEL: CareerStage[] = ["school", "college", "fresher", "graduate", "intern"];

export function isEntryLevel(r: Pick<Resume, "careerStage" | "experienceLevel">) {
  return ENTRY_LEVEL.includes(r.careerStage) || ["none", "academic"].includes(r.experienceLevel);
}

/** Which sections the questionnaire asks about, based on onboarding answers. */
export function sectionsForProfile(
  r: Pick<Resume, "careerStage" | "experienceLevel" | "applicationType">,
): SectionKey[] {
  const hasWork = !["none", "academic", "internship"].includes(r.experienceLevel);
  const hasInternship = r.experienceLevel === "internship" || r.careerStage === "graduate" || r.careerStage === "college";
  const base: SectionKey[] = ["summary", "skills", "education", "projects", "certifications"];
  const s = new Set<SectionKey>(base);
  switch (r.careerStage) {
    case "school":
      ["achievements", "leadership", "languages", "volunteer"].forEach((k) => s.add(k as SectionKey));
      break;
    case "college":
    case "graduate":
    case "fresher":
      ["coursework", "achievements", "leadership", "languages"].forEach((k) => s.add(k as SectionKey));
      break;
    case "intern":
      ["coursework", "achievements", "leadership", "languages"].forEach((k) => s.add(k as SectionKey));
      break;
    case "experienced":
      ["experience", "achievements", "leadership", "publications", "languages"].forEach((k) => s.add(k as SectionKey));
      break;
    case "changer":
      ["experience", "coursework", "achievements", "volunteer", "languages"].forEach((k) => s.add(k as SectionKey));
      break;
    case "freelancer":
      ["services", "experience", "achievements", "languages"].forEach((k) => s.add(k as SectionKey));
      break;
    default:
      ["experience", "achievements", "languages"].forEach((k) => s.add(k as SectionKey));
  }
  if (hasWork) s.add("experience");
  if (hasInternship || r.experienceLevel === "internship") s.add("internships");
  if (r.applicationType === "internship" || r.careerStage === "intern") s.add("availability");
  s.add("custom");
  return recommendedOrder(r).filter((k) => s.has(k));
}

/** Recommended section order for the career stage. */
export function recommendedOrder(r: Pick<Resume, "careerStage" | "experienceLevel">): SectionKey[] {
  if (isEntryLevel(r)) {
    return ["summary", "education", "skills", "projects", "internships", "experience", "certifications", "coursework", "achievements", "leadership", "volunteer", "publications", "services", "languages", "availability", "custom"];
  }
  if (r.careerStage === "changer") {
    return ["summary", "skills", "projects", "certifications", "coursework", "experience", "education", "achievements", "volunteer", "leadership", "publications", "internships", "services", "languages", "availability", "custom"];
  }
  if (r.careerStage === "freelancer") {
    return ["summary", "services", "skills", "projects", "experience", "education", "certifications", "achievements", "leadership", "volunteer", "publications", "internships", "coursework", "languages", "availability", "custom"];
  }
  return ["summary", "experience", "skills", "projects", "education", "certifications", "achievements", "leadership", "publications", "volunteer", "internships", "coursework", "services", "languages", "availability", "custom"];
}

export function recommendedTemplate(r: Pick<Resume, "careerStage" | "experienceLevel" | "targetRole">): TemplateId {
  if (isEntryLevel(r)) return "student";
  if (/develop|engineer|admin|devops|data|security|cloud|it /i.test(r.targetRole)) return "technical";
  return "professional";
}

/** Does a section currently hold user content? Used to warn before hiding it. */
export function sectionHasContent(r: Resume, k: SectionKey): boolean {
  switch (k) {
    case "summary": return !!r.summary.trim();
    case "skills": return !!(r.technicalSkills.trim() || r.softSkills.trim() || r.transferableSkills.trim());
    case "coursework": return !!r.coursework.trim();
    case "languages": return !!r.languages.trim();
    case "services": return !!r.services.trim();
    case "availability": return Object.values(r.availability).some((v) => !!v);
    case "custom": return r.custom.length > 0;
    default: return (r[k] as unknown[]).length > 0;
  }
}
