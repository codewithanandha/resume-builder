import type { CertEntry, EducationEntry, ProjectEntry, SimpleEntry, WorkEntry } from "@/lib/resume/types";

/** Typed question definition used by the questionnaire engine. */
export interface FieldDef<T> {
  key: keyof T & string;
  label: string;
  type: "text" | "textarea" | "month" | "checkbox" | "url" | "select";
  helper?: string;
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  /** Hide this field when the predicate returns false for the entry. */
  visibleIf?: (entry: T) => boolean;
  half?: boolean;
}

export const WORK_FIELDS: FieldDef<WorkEntry>[] = [
  { key: "title", label: "Job title", type: "text", required: true, placeholder: "e.g. IT Support Engineer", half: true },
  { key: "org", label: "Employer / organization", type: "text", required: true, half: true },
  { key: "type", label: "Employment type", type: "select", half: true, options: ["", "Full-time", "Part-time", "Internship", "Contract", "Freelance", "Apprenticeship"].map((v) => ({ value: v, label: v || "Select…" })) },
  { key: "location", label: "Location", type: "text", placeholder: "City, Country or Remote", half: true },
  { key: "start", label: "Start month", type: "month", half: true },
  { key: "end", label: "End month", type: "month", half: true, visibleIf: (e) => !e.current },
  { key: "current", label: "I currently work here", type: "checkbox" },
  { key: "bullets", label: "Responsibilities & achievements", type: "textarea", helper: "One per line. Start with an action verb. Only include results you can back up.", placeholder: "Resolved hardware and network tickets for staff\nDocumented setup steps for new laptops" },
  { key: "tools", label: "Tools & technologies", type: "text", placeholder: "Comma separated" },
];

export const EDU_FIELDS: FieldDef<EducationEntry>[] = [
  { key: "degree", label: "Degree / qualification", type: "text", required: true, placeholder: "e.g. B.Tech, High School Diploma", half: true },
  { key: "field", label: "Specialization", type: "text", placeholder: "e.g. Computer Science", half: true },
  { key: "institution", label: "Institution", type: "text", required: true, half: true },
  { key: "location", label: "Location", type: "text", half: true },
  { key: "start", label: "Start month", type: "month", half: true },
  { key: "end", label: "Graduation month", type: "month", half: true },
  { key: "expected", label: "This is an expected graduation date", type: "checkbox" },
  { key: "grade", label: "GPA / percentage (optional)", type: "text", placeholder: "e.g. CGPA 8.2/10" },
  { key: "details", label: "Highlights (optional)", type: "textarea", helper: "Thesis, honours, or relevant details — one per line." },
];

export const PROJECT_FIELDS: FieldDef<ProjectEntry>[] = [
  { key: "name", label: "Project name", type: "text", required: true, half: true },
  { key: "role", label: "Your role", type: "text", placeholder: "e.g. Team lead, Solo", half: true },
  { key: "tech", label: "Technologies / tools", type: "text", placeholder: "Comma separated" },
  { key: "link", label: "Link (GitHub, demo, portfolio)", type: "url", placeholder: "github.com/you/project" },
  { key: "start", label: "Start month (optional)", type: "month", half: true },
  { key: "end", label: "End month (optional)", type: "month", half: true },
  { key: "bullets", label: "What you did", type: "textarea", helper: "One per line. Describe what you built and genuine outcomes." },
];

export const CERT_FIELDS: FieldDef<CertEntry>[] = [
  { key: "name", label: "Certification", type: "text", required: true, half: true },
  { key: "issuer", label: "Issuer", type: "text", half: true },
  { key: "date", label: "Issued", type: "month", half: true },
  { key: "link", label: "Credential link (optional)", type: "url", half: true },
];

export const SIMPLE_FIELDS: FieldDef<SimpleEntry>[] = [
  { key: "title", label: "Title", type: "text", required: true, half: true },
  { key: "subtitle", label: "Organization / context", type: "text", half: true },
  { key: "date", label: "Date (optional)", type: "month", half: true },
  { key: "description", label: "Details (optional)", type: "textarea", helper: "One point per line." },
];

export const isEmail = (s: string) => !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const isUrl = (s: string) => !s || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s.trim());
