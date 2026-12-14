import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { uid } from "@/lib/resume/store";
import { validateRange } from "@/lib/resume/dates";
import { cn } from "@/lib/utils";
import { type FieldDef, isUrl } from "./fields";

export function Field({ label, helper, error, required, children, id, half }: { label: string; helper?: string | undefined; error?: string | null | undefined; required?: boolean | undefined; children: ReactNode; id: string; half?: boolean | undefined }) {
  return (
    <div className={cn("space-y-1.5", half ? "sm:col-span-1" : "sm:col-span-2")}>
      <label htmlFor={id} className="text-sm font-medium">{label}{required ? <span className="text-destructive"> *</span> : <span className="font-normal text-muted-foreground"> </span>}</label>
      {children}
      {error ? <p id={`${id}-err`} role="alert" className="text-xs text-destructive">{error}</p> : helper && <p className="text-xs text-muted-foreground">{helper}</p>}
    </div>
  );
}

export function TextField({ label, value, onChange, helper, placeholder, required, multiline, type = "text", error, half }: { label: string; value: string; onChange: (v: string) => void; helper?: string; placeholder?: string; required?: boolean; multiline?: boolean; type?: string; error?: string | null; half?: boolean }) {
  const id = useId();
  const common = { id, value, placeholder, "aria-invalid": !!error, "aria-describedby": error ? `${id}-err` : undefined };
  return (
    <Field id={id} label={label} helper={helper} error={error} required={required} half={half}>
      {multiline ? <Textarea rows={4} {...common} onChange={(e) => onChange(e.target.value)} /> : <Input type={type} {...common} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

function entryError<T extends Record<string, unknown>>(e: T): string | null {
  if ("start" in e && "end" in e) return validateRange(String(e["start"] ?? ""), String(e["end"] ?? ""), Boolean(e["current"]));
  return null;
}

function EntryFields<T extends { id: string }>({ entry, fields, onChange }: { entry: T; fields: FieldDef<T>[]; onChange: (e: T) => void }) {
  const base = useId();
  const rangeErr = entryError(entry as unknown as Record<string, unknown>);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.filter((f) => !f.visibleIf || f.visibleIf(entry)).map((f) => {
        const id = `${base}-${f.key}`;
        const v = entry[f.key] as unknown;
        const set = (nv: unknown) => onChange({ ...entry, [f.key]: nv });
        if (f.type === "checkbox") {
          return (
            <label key={f.key} className="flex items-center gap-2 text-sm sm:col-span-2">
              <Checkbox checked={Boolean(v)} onCheckedChange={(c) => set(c === true)} /> {f.label}
            </label>
          );
        }
        const err = f.key === "end" ? rangeErr : f.type === "url" && !isUrl(String(v)) ? "Enter a valid web address." : null;
        return (
          <Field key={f.key} id={id} label={f.label} helper={f.helper} required={f.required} error={err} half={f.half}>
            {f.type === "textarea" ? (
              <Textarea id={id} rows={4} value={String(v ?? "")} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} />
            ) : f.type === "select" ? (
              <select id={id} value={String(v ?? "")} onChange={(e) => set(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <Input id={id} type={f.type === "month" ? "month" : "text"} value={String(v ?? "")} placeholder={f.placeholder} aria-invalid={!!err} onChange={(e) => set(e.target.value)} />
            )}
          </Field>
        );
      })}
    </div>
  );
}

export function RepeatableEditor<T extends { id: string }>({ items, onChange, fields, make, noun, titleOf }: { items: T[]; onChange: (items: T[]) => void; fields: FieldDef<T>[]; make: () => Omit<T, "id">; noun: string; titleOf: (e: T) => string }) {
  const move = (i: number, d: number) => {
    const n = [...items];
    const [x] = n.splice(i, 1);
    if (x) n.splice(i + d, 0, x);
    onChange(n);
  };
  return (
    <div className="space-y-4">
      {items.map((e, i) => (
        <fieldset key={e.id} className="rounded-lg border bg-background p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <legend className="truncate text-sm font-semibold">{titleOf(e) || `${noun} ${i + 1}`}</legend>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${noun}`} onClick={() => { if (window.confirm(`Remove this ${noun.toLowerCase()}?`)) onChange(items.filter((x) => x.id !== e.id)); }}><Trash2 /></Button>
            </div>
          </div>
          <EntryFields entry={e} fields={fields} onChange={(ne) => onChange(items.map((x) => (x.id === e.id ? ne : x)))} />
        </fieldset>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...items, { ...make(), id: uid() } as T])}><Plus /> Add {noun.toLowerCase()}</Button>
    </div>
  );
}
