import type { SectionKey, TemplateId } from "@/lib/resume/types";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  blurb: string;
  /** Sections this template pulls to the top, in order. Content is never changed. */
  priority: SectionKey[];
}

export const TEMPLATES: TemplateMeta[] = [
  { id: "classic", name: "Classic ATS", blurb: "Single column, traditional headings, serif type, no decoration.", priority: [] },
  { id: "modern", name: "Modern Minimal", blurb: "Generous spacing, one restrained blue accent, clear hierarchy.", priority: [] },
  { id: "technical", name: "Technical ATS", blurb: "Skills and projects up top, tech stacks and GitHub links emphasized.", priority: ["summary", "skills", "projects"] },
  { id: "student", name: "Student & Fresher", blurb: "Education first, academic projects, coursework and certifications.", priority: ["summary", "education", "projects", "skills", "certifications", "coursework"] },
  { id: "professional", name: "Professional Experience", blurb: "Summary then reverse-chronological work history with achievements.", priority: ["summary", "experience", "skills", "certifications"] },
];

export const PAGE_SIZES = {
  A4: { width: "210mm", height: "297mm", widthPx: 794, heightPx: 1123 },
  Letter: { width: "8.5in", height: "11in", widthPx: 816, heightPx: 1056 },
} as const;

export function orderForTemplate(t: TemplateId, userOrder: SectionKey[]): SectionKey[] {
  const pr = TEMPLATES.find((x) => x.id === t)?.priority ?? [];
  return [...pr.filter((k) => userOrder.includes(k)), ...userOrder.filter((k) => !pr.includes(k))];
}
