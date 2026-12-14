import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Copy, Download, Eye, EyeOff, FilePlus, Redo2, Save, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Logo } from "@/components/site/SiteLayout";
import { duplicateResume, getResume, resumeFileName, saveResume } from "@/lib/resume/store";
import { APPLICATION_TYPES, CAREER_STAGES, EXPERIENCE_LEVELS, recommendedOrder, SECTION_LABELS, sectionHasContent, sectionsForProfile } from "@/lib/resume/stages";
import type { Resume, SectionKey } from "@/lib/resume/types";
import { PaperPreview } from "@/features/templates/PaperPreview";
import { TEMPLATES } from "@/features/templates/templates";
import { printToPdf } from "@/features/templates/print";
import { sampleResume } from "@/features/templates/sample";
import { TextField } from "@/features/editor/FormBits";
import { SectionForm } from "@/features/editor/SectionForm";
import { isEmail, isUrl } from "@/features/editor/fields";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/editor/$id")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Resume editor — ResumeCraft AI" },
      { name: "description", content: "Edit your resume with a live preview and download it as a PDF." },
      { property: "og:title", content: "Resume editor — ResumeCraft AI" },
      { property: "og:description", content: "Live resume editor with five ATS-conscious templates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditorPage,
});

type Step = "profile" | "contact" | SectionKey | "design" | "download";

function EditorPage() {
  const { id } = Route.useParams();
  const initial = useMemo(() => getResume(id), [id]);
  if (!initial) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Resume not found</h1>
          <p className="mt-2 text-muted-foreground">It may have been deleted, or it was saved in a different browser.</p>
          <div className="mt-6 flex justify-center gap-2"><Button asChild><Link to="/create">Create a resume</Link></Button><Button asChild variant="outline"><Link to="/resumes">My resumes</Link></Button></div>
        </div>
      </div>
    );
  }
  return <Editor key={id} initial={initial} />;
}

function Editor({ initial }: { initial: Resume }) {
  const navigate = useNavigate();
  const [r, setR] = useState(initial);
  const [past, setPast] = useState<Resume[]>([]);
  const [future, setFuture] = useState<Resume[]>([]);
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const [stepIdx, setStepIdx] = useState(0);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState(0.55);
  const [pages, setPages] = useState(1);
  const [pendingProfile, setPendingProfile] = useState<Partial<Resume> | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const lastPush = useRef(0);

  const sections = useMemo(() => sectionsForProfile(r), [r.careerStage, r.experienceLevel, r.applicationType]); // eslint-disable-line react-hooks/exhaustive-deps
  const steps: Step[] = ["profile", "contact", ...sections, "design", "download"];
  const step: Step = steps[Math.min(stepIdx, steps.length - 1)] ?? "profile";

  const set = useCallback((p: Partial<Resume>) => {
    setR((cur) => {
      const now = Date.now();
      if (now - lastPush.current > 800) {
        setPast((h) => [...h.slice(-49), cur]);
        setFuture([]);
      }
      lastPush.current = now;
      return { ...cur, ...p };
    });
  }, []);

  const persist = useCallback((res: Resume, notify = false) => {
    setStatus("saving");
    try {
      saveResume(res);
      setStatus("saved");
      if (notify) toast.success("Draft saved in this browser.");
    } catch {
      setStatus("error");
      toast.error("Couldn't save — your browser storage may be full or blocked.");
    }
  }, []);

  // Autosave (debounced)
  useEffect(() => {
    if (r === initial) return;
    setStatus("saving");
    const t = setTimeout(() => persist(r), 600);
    return () => clearTimeout(t);
  }, [r, initial, persist]);

  const undo = () => { if (!past.length) return; setFuture((f) => [r, ...f]); setR(past[past.length - 1]!); setPast((p) => p.slice(0, -1)); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, r]); setR(future[0]!); setFuture((f) => f.slice(1)); };

  /** Changing onboarding answers: warn if sections holding content would be hidden. Data is never deleted. */
  const changeProfile = (p: Partial<Resume>) => {
    const next = { ...r, ...p };
    const lost = sectionsForProfile(r).filter((k) => !sectionsForProfile(next).includes(k) && sectionHasContent(r, k));
    if (lost.length) setPendingProfile(p);
    else set(p);
  };
  const lostSections = pendingProfile ? sectionsForProfile(r).filter((k) => !sectionsForProfile({ ...r, ...pendingProfile }).includes(k) && sectionHasContent(r, k)) : [];

  const contactErrors = { email: isEmail(r.contact.email) ? null : "Enter a valid email address.", linkedin: isUrl(r.contact.linkedin) ? null : "Enter a valid link.", github: isUrl(r.contact.github) ? null : "Enter a valid link.", website: isUrl(r.contact.website) ? null : "Enter a valid link." };
  const blockNext = step === "contact" && (!r.contact.fullName.trim() || !r.contact.email.trim() || Object.values(contactErrors).some(Boolean));

  const download = () => {
    persist(r);
    setPreviewOpen(false);
    setTimeout(() => printToPdf(resumeFileName(r), r.pageSize), 50);
  };

  const orderList = r.sectionOrder.filter((k) => sections.includes(k));
  const moveSection = (k: SectionKey, d: number) => {
    const o = [...r.sectionOrder];
    const visible = o.filter((x) => sections.includes(x));
    const i = visible.indexOf(k);
    const swap = visible[i + d];
    if (!swap) return;
    const a = o.indexOf(k), b = o.indexOf(swap);
    o[a] = swap;
    o[b] = k;
    set({ sectionOrder: o });
  };

  const stepLabel = (s: Step) => s === "profile" ? "About you" : s === "contact" ? "Contact" : s === "design" ? "Template & layout" : s === "download" ? "Preview & download" : SECTION_LABELS[s];

  return (
    <div className="flex h-screen flex-col bg-muted">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-3 md:px-4">
        <div className="hidden md:block"><Logo /></div>
        <Input aria-label="Resume name" value={r.title} onChange={(e) => set({ title: e.target.value })} className="h-8 max-w-56 font-medium" />
        <span className={cn("hidden text-xs sm:inline", status === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
          {status === "saving" ? "Saving…" : status === "saved" ? "Saved locally" : "Not saved"}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Undo" onClick={undo} disabled={!past.length}><Undo2 /></Button>
          <Button variant="ghost" size="icon" aria-label="Redo" onClick={redo} disabled={!future.length}><Redo2 /></Button>
          <Button variant="ghost" size="sm" className="hidden lg:inline-flex" onClick={() => persist(r, true)}><Save /> Save draft</Button>
          <Button variant="ghost" size="sm" className="hidden lg:inline-flex" onClick={() => { persist(r); const c = duplicateResume(r.id); if (c) { toast.success("Duplicate created."); navigate({ to: "/editor/$id", params: { id: c.id } }); } }}><Copy /> Duplicate</Button>
          <Button variant="ghost" size="sm" className="hidden lg:inline-flex" asChild><Link to="/create"><FilePlus /> New</Link></Button>
          <Button variant="outline" size="sm" asChild><Link to="/resumes">My resumes</Link></Button>
          <Button size="sm" onClick={() => setPreviewOpen(true)}><Download /> <span className="hidden sm:inline">Download PDF</span></Button>
        </div>
      </header>

      <div className="border-b bg-card px-3 py-2 md:hidden">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "edit" | "preview")}>
          <TabsList className="w-full"><TabsTrigger value="edit" className="flex-1">Editor</TabsTrigger><TabsTrigger value="preview" className="flex-1">Preview</TabsTrigger></TabsList>
        </Tabs>
      </div>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Steps" className="hidden w-52 shrink-0 overflow-y-auto border-r bg-card p-3 xl:block">
          <ol className="space-y-0.5">
            {steps.map((s, i) => (
              <li key={s}>
                <button onClick={() => setStepIdx(i)} aria-current={i === stepIdx ? "step" : undefined} className={cn("w-full rounded-md px-3 py-1.5 text-left text-sm hover:bg-muted", i === stepIdx && "bg-accent font-semibold text-accent-foreground", r.hiddenSections.includes(s as SectionKey) && "text-muted-foreground line-through")}>
                  {stepLabel(s)}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <section className={cn("min-w-0 flex-1 overflow-y-auto md:max-w-xl md:border-r lg:max-w-2xl", tab === "preview" && "hidden md:block")} aria-label="Editor">
          <div className="sticky top-0 z-10 border-b bg-card/95 px-5 py-3 backdrop-blur">
            <div className="mb-1.5 flex justify-between text-xs text-muted-foreground"><span>Step {stepIdx + 1} of {steps.length}</span><span>{stepLabel(step)}</span></div>
            <Progress value={((stepIdx + 1) / steps.length) * 100} aria-label="Progress" />
          </div>
          <div className="p-5">
            <div className="mb-5 flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold text-primary">{stepLabel(step)}</h1>
              {sections.includes(step as SectionKey) && (
                <Button variant="ghost" size="sm" onClick={() => { const k = step as SectionKey; set({ hiddenSections: r.hiddenSections.includes(k) ? r.hiddenSections.filter((x) => x !== k) : [...r.hiddenSections, k] }); }}>
                  {r.hiddenSections.includes(step as SectionKey) ? <><Eye /> Show on resume</> : <><EyeOff /> Hide section</>}
                </Button>
              )}
            </div>

            {step === "profile" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Sel label="What describes you best?" value={r.careerStage} options={CAREER_STAGES} onChange={(v) => changeProfile({ careerStage: v as Resume["careerStage"] })} />
                <Sel label="Applying for" value={r.applicationType} options={APPLICATION_TYPES} onChange={(v) => changeProfile({ applicationType: v as Resume["applicationType"] })} />
                <Sel label="Experience" value={r.experienceLevel} options={EXPERIENCE_LEVELS} onChange={(v) => changeProfile({ experienceLevel: v as Resume["experienceLevel"] })} />
                <TextField half label="Target role" value={r.targetRole} onChange={(v) => set({ targetRole: v })} required />
                <TextField multiline label="Job description (optional)" value={r.jobDescription} onChange={(v) => set({ jobDescription: v })} helper="Kept with this draft for reference while you write." />
                <p className="text-xs text-muted-foreground sm:col-span-2">Changing these updates which sections we ask about. Nothing you've written is deleted.</p>
              </div>
            )}
            {step === "contact" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Full name" required value={r.contact.fullName} onChange={(v) => set({ contact: { ...r.contact, fullName: v } })} />
                <TextField half label="Email" required type="email" value={r.contact.email} error={contactErrors.email} onChange={(v) => set({ contact: { ...r.contact, email: v } })} />
                <TextField half label="Phone" type="tel" value={r.contact.phone} onChange={(v) => set({ contact: { ...r.contact, phone: v } })} />
                <TextField half label="City and country" value={r.contact.location} onChange={(v) => set({ contact: { ...r.contact, location: v } })} placeholder="e.g. Kochi, India" />
                <TextField half label="LinkedIn" value={r.contact.linkedin} error={contactErrors.linkedin} onChange={(v) => set({ contact: { ...r.contact, linkedin: v } })} placeholder="linkedin.com/in/you" />
                <TextField half label="GitHub" value={r.contact.github} error={contactErrors.github} onChange={(v) => set({ contact: { ...r.contact, github: v } })} placeholder="github.com/you" />
                <TextField half label="Portfolio / website" value={r.contact.website} error={contactErrors.website} onChange={(v) => set({ contact: { ...r.contact, website: v } })} />
              </div>
            )}
            {sections.includes(step as SectionKey) && <SectionForm k={step as SectionKey} r={r} set={set} />}
            {step === "design" && (
              <div className="space-y-8">
                <div>
                  <h2 className="mb-3 font-semibold">Template</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {TEMPLATES.map((t) => (
                      <button key={t.id} onClick={() => set({ template: t.id })} aria-pressed={r.template === t.id} className={cn("rounded-lg border bg-card p-2 text-left transition hover:border-brand", r.template === t.id && "border-brand ring-2 ring-brand")}>
                        <PaperPreview resume={sampleResume(t.id)} fit />
                        <span className="mt-2 block text-sm font-semibold">{t.name}{r.template === t.id && " ✓"}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="mb-3 font-semibold">Page size</h2>
                  <div className="flex gap-2">{(["A4", "Letter"] as const).map((p) => <Button key={p} variant={r.pageSize === p ? "default" : "outline"} onClick={() => set({ pageSize: p })}>{p === "A4" ? "A4" : "US Letter"}</Button>)}</div>
                </div>
                <div>
                  <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Section order</h2><Button variant="link" size="sm" onClick={() => set({ sectionOrder: recommendedOrder(r) })}>Use recommended order</Button></div>
                  <p className="mb-3 text-xs text-muted-foreground">Some templates move key sections to the top (e.g. Student puts Education first).</p>
                  <ul className="space-y-1.5">
                    {orderList.map((k, i) => (
                      <li key={k} className="flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm">
                        <span className={cn("flex-1", r.hiddenSections.includes(k) && "text-muted-foreground line-through")}>{SECTION_LABELS[k]}</span>
                        <Button variant="ghost" size="icon" aria-label={`Move ${SECTION_LABELS[k]} up`} disabled={i === 0} onClick={() => moveSection(k, -1)}><ArrowUp /></Button>
                        <Button variant="ghost" size="icon" aria-label={`Move ${SECTION_LABELS[k]} down`} disabled={i === orderList.length - 1} onClick={() => moveSection(k, 1)}><ArrowDown /></Button>
                        <Button variant="ghost" size="icon" aria-label={r.hiddenSections.includes(k) ? `Show ${SECTION_LABELS[k]}` : `Hide ${SECTION_LABELS[k]}`} onClick={() => set({ hiddenSections: r.hiddenSections.includes(k) ? r.hiddenSections.filter((x) => x !== k) : [...r.hiddenSections, k] })}>{r.hiddenSections.includes(k) ? <EyeOff /> : <Eye />}</Button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {step === "download" && (
              <div className="space-y-4">
                <p className="text-muted-foreground">Your resume is {pages} page{pages > 1 ? "s" : ""} on {r.pageSize === "A4" ? "A4" : "US Letter"}. {pages > 2 && "Most recruiters prefer one or two pages."}</p>
                <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Click <strong>Preview & download</strong> to check the final layout.</li>
                  <li>In the print dialog, set destination to <strong>Save as PDF</strong>.</li>
                  <li>The file name is suggested as <code className="rounded bg-muted px-1">{resumeFileName(r)}.pdf</code>.</li>
                </ol>
                <Button size="lg" onClick={() => setPreviewOpen(true)}><Download /> Preview & download</Button>
              </div>
            )}

            <div className="mt-10 flex justify-between border-t pt-5">
              <Button variant="ghost" onClick={() => setStepIdx((i) => Math.max(0, i - 1))} disabled={stepIdx === 0}><ArrowLeft /> Back</Button>
              {stepIdx < steps.length - 1 && <Button onClick={() => setStepIdx((i) => i + 1)} disabled={blockNext} title={blockNext ? "Add your name and a valid email first" : undefined}>{["contact", "profile", "design"].includes(step) ? "Next" : "Next / skip"} <ArrowRight /></Button>}
            </div>
          </div>
        </section>

        <section className={cn("min-w-0 flex-1 flex-col overflow-hidden", tab === "edit" ? "hidden md:flex" : "flex")} aria-label="Live preview">
          <div className="flex items-center gap-2 border-b bg-card px-3 py-2 text-sm">
            <select aria-label="Template" value={r.template} onChange={(e) => set({ template: e.target.value as Resume["template"] })} className="h-8 rounded-md border bg-background px-2">
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <span className="text-muted-foreground">{pages} page{pages > 1 ? "s" : ""}</span>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.35, z - 0.1))}><ZoomOut /></Button>
              <span className="w-10 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
              <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}><ZoomIn /></Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6">
            <PaperPreview resume={r} zoom={zoom} onPages={setPages} printable={!previewOpen} />
          </div>
        </section>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Final preview</DialogTitle>
            <DialogDescription>{pages} page{pages > 1 ? "s" : ""} · {r.pageSize === "A4" ? "A4" : "US Letter"} · Red lines mark page breaks. Choose "Save as PDF" in the next dialog.</DialogDescription>
          </DialogHeader>
          <div className="overflow-auto rounded bg-muted p-4"><PaperPreview resume={r} zoom={0.75} printable /></div>
          <DialogFooter><Button variant="outline" onClick={() => setPreviewOpen(false)}>Keep editing</Button><Button onClick={download}><Download /> Download PDF</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pendingProfile} onOpenChange={(o) => !o && setPendingProfile(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Some sections will be hidden</DialogTitle>
            <DialogDescription>With this change we won't ask about: {lostSections.map((k) => SECTION_LABELS[k]).join(", ")}. Your content is kept and comes back if you switch again.</DialogDescription>
          </DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setPendingProfile(null)}>Cancel</Button><Button onClick={() => { if (pendingProfile) set(pendingProfile); setPendingProfile(null); }}>Continue</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Sel({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  const id = `sel-${label.replace(/\W/g, "")}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
