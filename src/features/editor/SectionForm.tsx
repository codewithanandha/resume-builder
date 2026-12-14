import type { Resume, SectionKey, SimpleEntry, WorkEntry } from "@/lib/resume/types";
import { Checkbox } from "@/components/ui/checkbox";
import { validateRange } from "@/lib/resume/dates";
import { CERT_FIELDS, EDU_FIELDS, PROJECT_FIELDS, SIMPLE_FIELDS, WORK_FIELDS } from "./fields";
import { RepeatableEditor, TextField } from "./FormBits";

const work = (type: string): Omit<WorkEntry, "id"> => ({ title: "", org: "", location: "", type, start: "", end: "", current: false, bullets: "", tools: "" });
const simple = (): Omit<SimpleEntry, "id"> => ({ title: "", subtitle: "", date: "", description: "" });

export function SectionForm({ k, r, set }: { k: SectionKey; r: Resume; set: (p: Partial<Resume>) => void }) {
  const entry = r.careerStage === "fresher" || r.careerStage === "school";
  switch (k) {
    case "summary":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Professional headline" value={r.headline} onChange={(v) => set({ headline: v })} placeholder={`e.g. Aspiring ${r.targetRole || "Web Developer"}`} helper="A short line under your name. Optional." />
          {r.careerStage === "changer" && <TextField label="Previous career" value={r.previousCareer} onChange={(v) => set({ previousCareer: v })} placeholder="e.g. Retail store manager" helper="Used to guide your summary; not printed on its own." />}
          <TextField multiline label={entry ? "Career objective" : "Professional summary"} value={r.summary} onChange={(v) => set({ summary: v })} helper="2–4 sentences about your real strengths and what you're looking for." />
        </div>
      );
    case "skills":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField multiline label="Technical skills" value={r.technicalSkills} onChange={(v) => set({ technicalSkills: v })} helper="Comma separated. Only skills you can discuss in an interview." placeholder="e.g. Cisco IOS, TCP/IP, Windows Server" />
          {r.careerStage === "changer" && <TextField multiline label="Transferable skills" value={r.transferableSkills} onChange={(v) => set({ transferableSkills: v })} placeholder="e.g. Stakeholder communication, Scheduling" />}
          <TextField label="Soft skills" value={r.softSkills} onChange={(v) => set({ softSkills: v })} placeholder="e.g. Communication, Teamwork" />
        </div>
      );
    case "experience":
      return <RepeatableEditor items={r.experience} onChange={(experience) => set({ experience })} fields={WORK_FIELDS} make={() => work("Full-time")} noun="Experience" titleOf={(e) => [e.title, e.org].filter(Boolean).join(" at ")} />;
    case "internships":
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Only internships you have actually completed or are doing now. No internships yet? Leave this empty — it won't appear on your resume.</p>
          <RepeatableEditor items={r.internships} onChange={(internships) => set({ internships })} fields={WORK_FIELDS} make={() => work("Internship")} noun="Internship" titleOf={(e) => [e.title, e.org].filter(Boolean).join(" at ")} />
        </div>
      );
    case "education":
      return <RepeatableEditor items={r.education} onChange={(education) => set({ education })} fields={EDU_FIELDS} make={() => ({ degree: "", field: "", institution: "", location: "", start: "", end: "", expected: entry || r.careerStage === "college" || r.careerStage === "intern", grade: "", details: "" })} noun="Education" titleOf={(e) => [e.degree, e.institution].filter(Boolean).join(", ")} />;
    case "projects":
      return <RepeatableEditor items={r.projects} onChange={(projects) => set({ projects })} fields={PROJECT_FIELDS} make={() => ({ name: "", role: "", link: "", start: "", end: "", tech: "", bullets: "" })} noun="Project" titleOf={(e) => e.name} />;
    case "certifications":
      return <RepeatableEditor items={r.certifications} onChange={(certifications) => set({ certifications })} fields={CERT_FIELDS} make={() => ({ name: "", issuer: "", date: "", link: "" })} noun="Certification" titleOf={(e) => e.name} />;
    case "coursework":
      return <TextField multiline label="Relevant coursework" value={r.coursework} onChange={(v) => set({ coursework: v })} helper="Comma separated." placeholder="e.g. Computer Networks, Operating Systems" />;
    case "languages":
      return <TextField label="Languages" value={r.languages} onChange={(v) => set({ languages: v })} placeholder="e.g. English (fluent), Tamil (native)" />;
    case "services":
      return <TextField multiline label="Services you offer" value={r.services} onChange={(v) => set({ services: v })} placeholder="e.g. Website development, SEO audits" helper="Comma separated. Client names can be left out for confidentiality." />;
    case "achievements":
    case "leadership":
    case "volunteer":
    case "publications":
      return <RepeatableEditor items={r[k]} onChange={(v) => set({ [k]: v } as Partial<Resume>)} fields={SIMPLE_FIELDS} make={simple} noun="Entry" titleOf={(e) => e.title} />;
    case "custom":
      return (
        <div className="space-y-4">
          <TextField label="Section title" value={r.customTitle} onChange={(v) => set({ customTitle: v })} placeholder="e.g. Hobbies, Hackathons" />
          <RepeatableEditor items={r.custom} onChange={(custom) => set({ custom })} fields={SIMPLE_FIELDS} make={simple} noun="Entry" titleOf={(e) => e.title} />
        </div>
      );
    case "availability": {
      const a = r.availability;
      const upd = (p: Partial<typeof a>) => set({ availability: { ...a, ...p } });
      return (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Your preferred internship window. This is kept separate from work history and is never shown as employment.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField half type="month" label="Earliest start" value={a.earliestStart} onChange={(v) => upd({ earliestStart: v })} />
            <TextField half type="month" label="Preferred end" value={a.preferredEnd} onChange={(v) => upd({ preferredEnd: v })} error={validateRange(a.earliestStart, a.preferredEnd)} />
            <TextField half label="Duration" value={a.duration} onChange={(v) => upd({ duration: v })} placeholder="e.g. 3 months" />
            <div className="space-y-1.5">
              <label htmlFor="mode" className="text-sm font-medium">Work mode</label>
              <select id="mode" value={a.workMode} onChange={(e) => upd({ workMode: e.target.value as typeof a.workMode })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">No preference</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option>
              </select>
            </div>
            <TextField half label="Preferred location" value={a.preferredLocation} onChange={(v) => upd({ preferredLocation: v })} />
            <TextField half label="Schedule" value={a.schedule} onChange={(v) => upd({ schedule: v })} placeholder="e.g. 20 hrs/week during semester" />
          </div>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={r.showAvailability} onCheckedChange={(c) => set({ showAvailability: c === true })} /> Show availability on my resume</label>
        </div>
      );
    }
  }
}
