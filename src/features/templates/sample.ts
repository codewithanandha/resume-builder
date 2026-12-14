import { blankResume } from "@/lib/resume/store";
import type { Resume, TemplateId } from "@/lib/resume/types";

/** Clearly-labelled sample content used only for template thumbnails. */
export function sampleResume(template: TemplateId): Resume {
  return blankResume({
    id: `sample-${template}`,
    template,
    careerStage: "graduate",
    experienceLevel: "internship",
    targetRole: "Web Developer",
    contact: { fullName: "Sample Name", email: "sample@example.com", phone: "+00 0000 000000", location: "City, Country", linkedin: "linkedin.com/in/sample", github: "github.com/sample", website: "" },
    headline: "Sample headline — your target role",
    summary: "This is sample text showing where your own summary will appear. Replace it with two or three sentences about your real strengths and goals.",
    technicalSkills: "Skill one, Skill two, Skill three, Skill four",
    softSkills: "Communication, Teamwork",
    education: [{ id: "e", degree: "Degree name", field: "Specialization", institution: "Institution name", location: "City", start: "2021-08", end: "2025-05", expected: true, grade: "", details: "" }],
    projects: [{ id: "p", name: "Sample project", role: "", link: "github.com/sample/project", start: "", end: "", tech: "Tool A, Tool B", bullets: "What you built and why\nWhat you learned or delivered" }],
    internships: [{ id: "i", title: "Intern title", org: "Organization", location: "City", type: "Internship", start: "2024-06", end: "2024-08", current: false, bullets: "Responsibility you actually had\nAnother genuine contribution", tools: "" }],
    experience: [{ id: "x", title: "Job title", org: "Employer", location: "City", type: "Full-time", start: "2023-01", end: "", current: true, bullets: "Responsibility you actually had\nA real achievement", tools: "" }],
    certifications: [{ id: "c", name: "Certification name", issuer: "Issuer", date: "2024-03", link: "" }],
    coursework: "Course one, Course two, Course three",
  });
}
