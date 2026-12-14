import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, FileDown, ListChecks, ShieldCheck, Sparkles, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SiteLayout } from "@/components/site/SiteLayout";
import { TEMPLATES } from "@/features/templates/templates";
import { PaperPreview } from "@/features/templates/PaperPreview";
import { sampleResume } from "@/features/templates/sample";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeCraft AI — Build a Resume That Opens Doors" },
      { name: "description", content: "Free ATS-friendly resume builder for students, freshers, interns and professionals. Adaptive questions, five templates, PDF download." },
      { property: "og:title", content: "ResumeCraft AI — Build a Resume That Opens Doors" },
      { property: "og:description", content: "Adaptive questions, five ATS-conscious templates and real PDF downloads." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { t: "Tell us about you", d: "Five quick questions about your stage, goal and target role." },
  { t: "Answer what matters", d: "Only the questions relevant to you. Skip anything optional." },
  { t: "Pick a template", d: "Switch between five ATS-conscious designs without losing content." },
  { t: "Download your PDF", d: "Real text-based PDF in A4 or US Letter, ready to send." },
];
const FEATURES = [
  { i: ListChecks, t: "Adaptive questionnaire", d: "Freshers never see empty work-history forms. Professionals get multi-job entry." },
  { i: LayoutTemplate, t: "Five ATS templates", d: "Single-column reading order, real text, no skill bars or images of text." },
  { i: FileDown, t: "Real PDF export", d: "Selectable, searchable text with clickable links and sensible page breaks." },
  { i: ShieldCheck, t: "Private by default", d: "Guest drafts stay in your browser. Nothing is uploaded without your consent." },
  { i: CheckCircle2, t: "Date checks", d: "End dates can't precede start dates. 'Present' only when you confirm it." },
  { i: Sparkles, t: "Honest by design", d: "We never invent skills, employers, dates or achievements for you." },
];
const STAGES = [
  { t: "Student or fresher", d: "Education, academic projects, skills and certifications lead the page." },
  { t: "Internship applicant", d: "Add your availability window separately from any real internship history." },
  { t: "Experienced professional", d: "Reverse-chronological jobs with responsibilities, achievements and tools." },
  { t: "Career changer", d: "Transferable skills and relevant projects come before past roles." },
];
const FAQ = [
  ["Is ResumeCraft AI free?", "Yes. You can build, preview and download resumes without an account."],
  ["Where is my data stored?", "In guest mode your drafts are saved only in this browser's local storage. Clearing browser data removes them, so download a PDF to keep a copy."],
  ["Will my resume pass an ATS?", "Our templates follow common ATS guidance (single column, real text, standard headings), but no tool can guarantee how a specific employer's system scores a resume."],
  ["Can I change templates later?", "Yes. Your content is stored separately from the design, so switching templates never changes or deletes anything."],
  ["How do I get a PDF?", "Click Download PDF and choose 'Save as PDF' in the dialog. The file contains real, selectable text."],
];

function Landing() {
  return (
    <SiteLayout>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
          <div>
            <p className="mb-4 inline-flex rounded-full border bg-card px-3 py-1 text-xs font-semibold text-brand">For students, freshers, interns & professionals</p>
            <h1 className="text-4xl font-bold leading-tight text-primary md:text-6xl">Build a Resume That Opens Doors</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">Answer a few questions tailored to where you are in your career. Get a clean, ATS-friendly resume and download it as a PDF — no sign-up needed.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/create">Create My Resume</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/templates">Explore Templates</Link></Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm" aria-hidden>
            <div className="absolute -right-6 top-8 w-[85%] rotate-3 opacity-70"><PaperPreview resume={sampleResume("modern")} fit /></div>
            <div className="relative w-[90%]"><PaperPreview resume={sampleResume("student")} fit /></div>
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold text-primary">Five templates, one set of content</h2>
        <p className="mt-2 text-muted-foreground">Previews below use clearly marked sample text.</p>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-5">
          {TEMPLATES.map((t) => (
            <Link key={t.id} to="/templates" className="group">
              <div className="overflow-hidden rounded-md border bg-card transition group-hover:-translate-y-1 group-hover:shadow-card"><PaperPreview resume={sampleResume(t.id)} fit /></div>
              <p className="mt-3 font-semibold">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold text-primary">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="rounded-lg border bg-background p-5">
                <span className="font-display text-sm font-bold text-brand">Step {i + 1}</span>
                <h3 className="mt-2 font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold text-primary">Built to be honest and readable</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ i: Icon, t, d }) => (
            <div key={t} className="rounded-lg border bg-card p-6 shadow-card">
              <Icon className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-3 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold">Questions that fit your career stage</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {STAGES.map((s) => (
              <div key={s.t} className="rounded-lg border border-primary-foreground/20 p-5">
                <h3 className="font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm opacity-80">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20">
        <h2 className="text-3xl font-bold text-primary">Frequently asked questions</h2>
        <Accordion type="single" collapsible className="mt-8">
          {(FAQ as [string, string][]).map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-12 text-center"><Button asChild size="lg"><Link to="/create">Create My Resume</Link></Button></div>
      </section>
    </SiteLayout>
  );
}
