import { useSyncExternalStore } from "react";
import type { Resume } from "./types";
import { recommendedOrder, recommendedTemplate } from "./stages";

const KEY = "resumecraft.resumes.v1";
const EMPTY: Resume[] = [];
let cache: Resume[] | null = null;
const listeners = new Set<() => void>();

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

function read(): Resume[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Resume[]).map(normalize) : [];
  } catch {
    cache = [];
  }
  return cache;
}

/** Writes to local storage. Throws if the browser refuses (quota, private mode). */
function write(next: Resume[]) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  cache = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useResumes(): Resume[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useResume(id: string): Resume | undefined {
  const all = useResumes();
  return all.find((r) => r.id === id);
}

export function getResume(id: string) {
  return read().find((r) => r.id === id);
}

export function saveResume(r: Resume): Resume {
  const updated = { ...r, updatedAt: new Date().toISOString() };
  const all = read();
  const exists = all.some((x) => x.id === r.id);
  write(exists ? all.map((x) => (x.id === r.id ? updated : x)) : [updated, ...all]);
  return updated;
}

export function deleteResume(id: string) {
  write(read().filter((r) => r.id !== id));
}

export function duplicateResume(id: string): Resume | undefined {
  const src = getResume(id);
  if (!src) return;
  const now = new Date().toISOString();
  const copy: Resume = { ...structuredClone(src), id: uid(), title: `${src.title} (copy)`, createdAt: now, updatedAt: now };
  write([copy, ...read()]);
  return copy;
}

export function deleteAllResumes() {
  write([]);
}

export function blankResume(partial: Partial<Resume> = {}): Resume {
  const now = new Date().toISOString();
  const base: Resume = {
    id: uid(),
    title: "Untitled resume",
    targetRole: "",
    careerStage: "fresher",
    applicationType: "fulltime",
    experienceLevel: "none",
    jobDescription: "",
    template: "classic",
    pageSize: "A4",
    createdAt: now,
    updatedAt: now,
    contact: { fullName: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "" },
    headline: "",
    summary: "",
    technicalSkills: "",
    softSkills: "",
    experience: [],
    internships: [],
    education: [],
    projects: [],
    certifications: [],
    coursework: "",
    achievements: [],
    leadership: [],
    volunteer: [],
    publications: [],
    languages: "",
    services: "",
    previousCareer: "",
    transferableSkills: "",
    availability: { preferredLocation: "", workMode: "", earliestStart: "", preferredEnd: "", duration: "", schedule: "" },
    showAvailability: false,
    customTitle: "",
    custom: [],
    sectionOrder: [],
    hiddenSections: [],
    ...partial,
  };
  if (!base.sectionOrder.length) base.sectionOrder = recommendedOrder(base);
  if (!partial.template) base.template = recommendedTemplate(base);
  return base;
}

/** Fill in fields added in later versions so old drafts keep loading. */
function normalize(r: Resume): Resume {
  const b = blankResume({ id: r.id });
  return { ...b, ...r, contact: { ...b.contact, ...r.contact }, availability: { ...b.availability, ...r.availability } };
}

export function resumeFileName(r: Resume, suffix = "Resume") {
  const clean = (s: string) => s.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  const parts = [clean(r.contact.fullName), clean(r.targetRole), suffix].filter(Boolean);
  return parts.join("_");
}
