import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { TEMPLATES } from "@/features/templates/templates";
import { PaperPreview } from "@/features/templates/PaperPreview";
import { sampleResume } from "@/features/templates/sample";
import type { TemplateId } from "@/lib/resume/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "Resume templates — ResumeCraft AI" },
      { name: "description", content: "Five ATS-conscious, single-column resume templates: Classic, Modern, Technical, Student and Professional." },
      { property: "og:title", content: "Resume templates — ResumeCraft AI" },
      { property: "og:description", content: "Five ATS-conscious resume templates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const [sel, setSel] = useState<TemplateId>("classic");
  const meta = TEMPLATES.find((t) => t.id === sel)!;
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold text-primary">Template gallery</h1>
        <p className="mt-2 text-muted-foreground">All templates use a single-column reading order and real text. Previews use sample text.</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
          <ul className="space-y-2">
            {TEMPLATES.map((t) => (
              <li key={t.id}>
                <button onClick={() => setSel(t.id)} aria-pressed={sel === t.id} className={cn("w-full rounded-lg border bg-card p-4 text-left transition hover:border-brand", sel === t.id && "border-brand ring-2 ring-brand")}>
                  <span className="font-semibold">{t.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t.blurb}</span>
                </button>
              </li>
            ))}
            <li className="pt-4"><Button asChild className="w-full"><Link to="/create">Use {meta.name}</Link></Button></li>
          </ul>
          <div className="overflow-auto rounded-xl bg-muted p-4 md:p-8"><PaperPreview resume={sampleResume(sel)} fit /></div>
        </div>
      </div>
    </SiteLayout>
  );
}
