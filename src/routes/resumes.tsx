import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { SiteLayout } from "@/components/site/SiteLayout";
import { deleteAllResumes, deleteResume, duplicateResume, saveResume, useResumes } from "@/lib/resume/store";
import { TEMPLATES } from "@/features/templates/templates";
import { PaperPreview } from "@/features/templates/PaperPreview";

export const Route = createFileRoute("/resumes")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "My resumes — ResumeCraft AI" },
      { name: "description", content: "Your saved resume drafts: edit, rename, duplicate or delete." },
      { property: "og:title", content: "My resumes — ResumeCraft AI" },
      { property: "og:description", content: "Manage your saved resume drafts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const resumes = useResumes();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<{ id?: string; all?: boolean } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);

  const safe = (fn: () => void, ok: string) => {
    try { fn(); toast.success(ok); } catch { toast.error("That didn't work — browser storage may be blocked."); }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary">My resumes</h1>
            <p className="mt-1 text-sm text-muted-foreground">Guest mode: drafts are saved only in this browser. Clearing browser data or switching devices will remove them — download a PDF to keep a copy.</p>
          </div>
          <Button asChild><Link to="/create"><Plus /> New resume</Link></Button>
        </div>

        {resumes.length === 0 ? (
          <div className="mt-12 rounded-xl border border-dashed bg-card p-12 text-center">
            <h2 className="text-xl font-semibold">No resumes yet</h2>
            <p className="mt-2 text-muted-foreground">Answer five quick questions to start your first one.</p>
            <Button asChild className="mt-6"><Link to="/create">Create my resume</Link></Button>
          </div>
        ) : (
          <>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {resumes.map((r) => (
                <li key={r.id} className="flex flex-col rounded-xl border bg-card p-4 shadow-card">
                  <Link to="/editor/$id" params={{ id: r.id }} className="block overflow-hidden rounded-md border" aria-label={`Edit ${r.title}`}>
                    <div className="h-56 overflow-hidden"><PaperPreview resume={r} fit /></div>
                  </Link>
                  <div className="mt-4 flex-1">
                    {renaming === r.id ? (
                      <Input autoFocus defaultValue={r.title} aria-label="Resume name" onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== r.title) safe(() => saveResume({ ...r, title: v }), "Renamed."); setRenaming(null); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setRenaming(null); }} />
                    ) : (
                      <h2 className="truncate font-semibold">{r.title}</h2>
                    )}
                    <p className="text-sm text-muted-foreground">{r.targetRole || "No target role"} · {TEMPLATES.find((t) => t.id === r.template)?.name}</p>
                    <p className="text-xs text-muted-foreground">Updated {new Date(r.updatedAt).toLocaleString()}</p>
                  </div>
                  <div className="mt-3 flex gap-1">
                    <Button size="sm" onClick={() => navigate({ to: "/editor/$id", params: { id: r.id } })}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => setRenaming(r.id)}><Pencil /> Rename</Button>
                    <Button size="sm" variant="ghost" aria-label="Duplicate" onClick={() => safe(() => duplicateResume(r.id), "Duplicated.")}><Copy /></Button>
                    <Button size="sm" variant="ghost" aria-label="Delete" onClick={() => setConfirm({ id: r.id })}><Trash2 /></Button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-12 text-right"><Button variant="ghost" className="text-destructive" onClick={() => setConfirm({ all: true })}>Delete all local data</Button></div>
          </>
        )}
      </div>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.all ? "Delete all resumes?" : "Delete this resume?"}</AlertDialogTitle>
            <AlertDialogDescription>This can't be undone. Download a PDF first if you want to keep a copy.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (confirm?.all) safe(deleteAllResumes, "All local data deleted."); else if (confirm?.id) { const id = confirm.id; safe(() => deleteResume(id), "Resume deleted."); } setConfirm(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SiteLayout>
  );
}
