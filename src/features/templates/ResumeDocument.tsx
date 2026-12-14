import { forwardRef, type ReactNode } from "react";
import type { Resume, SectionKey, SimpleEntry, WorkEntry } from "@/lib/resume/types";
import { formatMonth, formatRange } from "@/lib/resume/dates";
import { SECTION_LABELS } from "@/lib/resume/stages";
import { orderForTemplate, PAGE_SIZES } from "./templates";

const lines = (s: string) => s.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
const list = (s: string) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const href = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const display = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

function Bullets({ text }: { text: string }) {
  const b = lines(text);
  return b.length ? <ul>{b.map((l, i) => <li key={i}>{l}</li>)}</ul> : null;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="r-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Work({ e, tech }: { e: WorkEntry; tech: boolean }) {
  return (
    <div className="r-entry" style={{ marginBottom: "6pt" }}>
      <div className="r-row">
        <strong>{[e.title, e.org].filter(Boolean).join(" — ")}</strong>
        <span className="r-muted">{formatRange(e.start, e.end, { current: e.current })}</span>
      </div>
      {(e.location || e.type) && <div className="r-muted">{[e.type, e.location].filter(Boolean).join(" · ")}</div>}
      <Bullets text={e.bullets} />
      {e.tools && <div className={tech ? "r-tech" : "r-muted"}>Tools: {e.tools}</div>}
    </div>
  );
}

function Simple({ items }: { items: SimpleEntry[] }) {
  return (
    <>
      {items.map((a) => (
        <div key={a.id} className="r-entry" style={{ marginBottom: "4pt" }}>
          <div className="r-row">
            <strong>{[a.title, a.subtitle].filter(Boolean).join(" — ")}</strong>
            <span className="r-muted">{formatMonth(a.date)}</span>
          </div>
          {a.description && <Bullets text={a.description} />}
        </div>
      ))}
    </>
  );
}

export function visibleSections(r: Resume): SectionKey[] {
  return orderForTemplate(r.template, r.sectionOrder).filter((k) => !r.hiddenSections.includes(k));
}

export const ResumeDocument = forwardRef<HTMLDivElement, { resume: Resume; id?: string | undefined; guides?: boolean; plain?: boolean }>(
  function ResumeDocument({ resume: r, id, guides, plain }, ref) {
    const A = ({ to, children }: { to: string; children: ReactNode }) => (plain ? <span>{children}</span> : <a href={to}>{children}</a>);
    const tech = r.template === "technical";
    const size = PAGE_SIZES[r.pageSize];
    const c = r.contact;
    const contactBits: ReactNode[] = [
      c.location, c.phone,
      c.email && <A to={`mailto:${c.email}`}>{c.email}</A>,
      c.linkedin && <A to={href(c.linkedin)}>{display(c.linkedin)}</A>,
      c.github && <A to={href(c.github)}>{display(c.github)}</A>,
      c.website && <A to={href(c.website)}>{display(c.website)}</A>,
    ].filter(Boolean);

    const render = (k: SectionKey): ReactNode => {
      switch (k) {
        case "summary":
          return r.summary.trim() && <Section title={r.careerStage === "fresher" || r.careerStage === "school" ? "Objective" : "Summary"}><p style={{ margin: 0 }}>{r.summary}</p></Section>;
        case "skills": {
          const rows: [string, string][] = ([["Technical", r.technicalSkills], ["Transferable", r.transferableSkills], ["Soft skills", r.softSkills]] as [string, string][]).filter(([, v]) => v.trim());
          return rows.length > 0 && (
            <Section title="Skills">
              {rows.map(([l, v]) => <div key={l} className={tech && l === "Technical" ? "r-tech" : undefined}><strong>{l}:</strong> {list(v).join(", ")}</div>)}
            </Section>
          );
        }
        case "experience":
        case "internships": {
          const items = r[k];
          return items.length > 0 && <Section title={SECTION_LABELS[k]}>{items.map((e) => <Work key={e.id} e={e} tech={tech} />)}</Section>;
        }
        case "education":
          return r.education.length > 0 && (
            <Section title="Education">
              {r.education.map((e) => (
                <div key={e.id} className="r-entry" style={{ marginBottom: "5pt" }}>
                  <div className="r-row">
                    <strong>{[e.degree, e.field].filter(Boolean).join(", ")}</strong>
                    <span className="r-muted">{formatRange(e.start, e.end, { expected: e.expected })}</span>
                  </div>
                  <div>{[e.institution, e.location].filter(Boolean).join(", ")}{e.grade && ` · ${e.grade}`}</div>
                  <Bullets text={e.details} />
                </div>
              ))}
            </Section>
          );
        case "projects":
          return r.projects.length > 0 && (
            <Section title="Projects">
              {r.projects.map((p) => (
                <div key={p.id} className="r-entry" style={{ marginBottom: "5pt" }}>
                  <div className="r-row">
                    <strong>{p.name}{p.role && <span style={{ fontWeight: 400 }}> — {p.role}</span>}</strong>
                    <span className="r-muted">{formatRange(p.start, p.end)}</span>
                  </div>
                  {p.tech && <div className={tech ? "r-tech" : "r-muted"}>{tech ? "Stack: " : ""}{p.tech}</div>}
                  {p.link && <div><A to={href(p.link)}>{display(p.link)}</A></div>}
                  <Bullets text={p.bullets} />
                </div>
              ))}
            </Section>
          );
        case "certifications":
          return r.certifications.length > 0 && (
            <Section title="Certifications">
              {r.certifications.map((x) => (
                <div key={x.id} className="r-row r-entry">
                  <span><strong>{x.name}</strong>{x.issuer && ` — ${x.issuer}`}{x.link && <> · <A to={href(x.link)}>{display(x.link)}</A></>}</span>
                  <span className="r-muted">{formatMonth(x.date)}</span>
                </div>
              ))}
            </Section>
          );
        case "coursework":
          return r.coursework.trim() && <Section title="Relevant Coursework"><div>{list(r.coursework).join(", ")}</div></Section>;
        case "languages":
          return r.languages.trim() && <Section title="Languages"><div>{list(r.languages).join(", ")}</div></Section>;
        case "services":
          return r.services.trim() && <Section title="Services"><div>{list(r.services).join(", ")}</div></Section>;
        case "achievements":
        case "leadership":
        case "volunteer":
        case "publications":
          return r[k].length > 0 && <Section title={SECTION_LABELS[k]}><Simple items={r[k]} /></Section>;
        case "custom":
          return r.custom.length > 0 && <Section title={r.customTitle || "Additional Information"}><Simple items={r.custom} /></Section>;
        case "availability": {
          const a = r.availability;
          if (!r.showAvailability) return null;
          const bits = [
            a.earliestStart && `Available from ${formatMonth(a.earliestStart)}`,
            a.preferredEnd && `until ${formatMonth(a.preferredEnd)}`,
            a.duration && `Duration: ${a.duration}`,
            a.workMode && `Preference: ${a.workMode === "onsite" ? "On-site" : a.workMode.charAt(0).toUpperCase() + a.workMode.slice(1)}`,
            a.preferredLocation && `Location: ${a.preferredLocation}`,
            a.schedule,
          ].filter(Boolean);
          return bits.length > 0 && <Section title="Availability"><div>{bits.join(" · ")}</div></Section>;
        }
      }
    };

    return (
      <div
        ref={ref}
        id={id}
        className={`resume t-${r.template}`}
        style={{
          width: size.width,
          minHeight: size.height,
          padding: "16mm 16mm",
          boxSizing: "border-box",
          position: "relative",
          backgroundImage: guides
            ? `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${size.height} - 1px), oklch(0.7 0.15 25 / 0.55) calc(${size.height} - 1px), oklch(0.7 0.15 25 / 0.55) ${size.height})`
            : undefined,
        }}
      >
        <header>
          <h1>{c.fullName || "Your Name"}</h1>
          {r.headline && <div className="r-headline" style={{ fontSize: "11pt", marginTop: "2pt" }}>{r.headline}</div>}
          {contactBits.length > 0 && (
            <div className="r-contact r-muted" style={{ marginTop: "3pt" }}>
              {contactBits.map((b, i) => <span key={i}>{i > 0 && " | "}{b}</span>)}
            </div>
          )}
        </header>
        {visibleSections(r).map((k) => <div key={k}>{render(k)}</div>)}
      </div>
    );
  },
);
