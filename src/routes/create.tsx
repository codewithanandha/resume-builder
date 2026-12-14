import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { SiteHeader } from "@/components/site/SiteLayout";
import { APPLICATION_TYPES, CAREER_STAGES, COMMON_ROLES, EXPERIENCE_LEVELS } from "@/lib/resume/stages";
import { blankResume, saveResume } from "@/lib/resume/store";
import type { ApplicationType, CareerStage, ExperienceLevel } from "@/lib/resume/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Create your resume — ResumeCraft AI" },
      { name: "description", content: "Answer five quick questions and get a questionnaire tailored to your career stage." },
      { property: "og:title", content: "Create your resume — ResumeCraft AI" },
      { property: "og:description", content: "Five quick questions to tailor your resume builder." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

function Choice<T extends string>({ options, value, onChange, name }: { options: { value: T; label: string }[]; value: T | ""; onChange: (v: T) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("rounded-lg border bg-card px-4 py-3 text-left text-sm font-medium transition hover:border-brand", value === o.value && "border-brand bg-accent text-accent-foreground ring-1 ring-brand")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<CareerStage | "">("");
  const [app, setApp] = useState<ApplicationType | "">("");
  const [role, setRole] = useState("");
  const [level, setLevel] = useState<ExperienceLevel | "">("");
  const [jd, setJd] = useState("");
  const [query, setQuery] = useState("");

  const roles = useMemo(() => COMMON_ROLES.filter((r) => r.toLowerCase().includes(query.toLowerCase())).slice(0, 12), [query]);
  const questions = ["What describes you best?", "What are you applying for?", "What is your target role?", "What experience do you have?", "Do you have a job description?"];
  const canNext = [!!stage, !!app, !!role.trim(), !!level, true][step];

  const finish = () => {
    try {
      const r = blankResume({
        careerStage: stage as CareerStage,
        applicationType: app as ApplicationType,
        experienceLevel: level as ExperienceLevel,
        targetRole: role.trim(),
        jobDescription: jd,
        title: `${role.trim()} resume`,
        showAvailability: app === "internship",
      });
      saveResume(r);
      navigate({ to: "/editor/$id", params: { id: r.id } });
    } catch {
      toast.error("Couldn't save your draft in this browser. Check that storage isn't blocked.");
    }
  };

  return (
    <div className="min-h-screen bg-hero">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="mb-2 flex justify-between text-sm text-muted-foreground"><span>Question {step + 1} of 5</span><span>{Math.round(((step + 1) / 5) * 100)}%</span></div>
        <Progress value={((step + 1) / 5) * 100} aria-label="Onboarding progress" />
        <div className="mt-8 rounded-xl border bg-card p-6 shadow-card md:p-8">
          <h1 className="text-2xl font-bold text-primary md:text-3xl">{questions[step]}</h1>
          <div className="mt-6">
            {step === 0 && <Choice name="Career stage" options={CAREER_STAGES} value={stage} onChange={setStage} />}
            {step === 1 && <Choice name="Application type" options={APPLICATION_TYPES} value={app} onChange={setApp} />}
            {step === 2 && (
              <div className="space-y-4">
                <label className="block text-sm font-medium" htmlFor="role">Target role</label>
                <Input id="role" value={role} onChange={(e) => { setRole(e.target.value); setQuery(e.target.value); }} placeholder="Search or type your own, e.g. Network Engineer" autoComplete="off" />
                <div className="flex flex-wrap gap-2" aria-label="Suggested roles">
                  {roles.map((r) => (
                    <button key={r} type="button" onClick={() => { setRole(r); setQuery(r); }} className={cn("rounded-full border px-3 py-1 text-sm hover:border-brand", role === r && "border-brand bg-accent")}>{r}</button>
                  ))}
                </div>
              </div>
            )}
            {step === 3 && <Choice name="Experience" options={EXPERIENCE_LEVELS} value={level} onChange={setLevel} />}
            {step === 4 && (
              <div className="space-y-2">
                <label className="block text-sm font-medium" htmlFor="jd">Paste the job description (optional)</label>
                <Textarea id="jd" rows={9} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the full job posting here, or skip this step." />
                <p className="text-xs text-muted-foreground">We keep it with your draft so you can refer to it while writing. You can add or change it later.</p>
              </div>
            )}
          </div>
          <div className="mt-8 flex justify-between">
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}><ArrowLeft /> Back</Button>
            {step < 4 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>Next <ArrowRight /></Button>
            ) : (
              <Button onClick={finish}>{jd.trim() ? "Continue" : "Skip & continue"} <ArrowRight /></Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
