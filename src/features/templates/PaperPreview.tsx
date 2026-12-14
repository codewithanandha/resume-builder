import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Resume } from "@/lib/resume/types";
import { ResumeDocument } from "./ResumeDocument";
import { PAGE_SIZES } from "./templates";

/** Scaled, live preview with page boundaries and a page counter. */
export function PaperPreview({
  resume, zoom = 1, fit = false, printable = false, onPages,
}: { resume: Resume; zoom?: number; fit?: boolean; printable?: boolean; onPages?: (n: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const doc = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [height, setHeight] = useState<number>(PAGE_SIZES[resume.pageSize].heightPx);
  const size = PAGE_SIZES[resume.pageSize];

  useLayoutEffect(() => {
    if (!fit || !wrap.current) return;
    const el = wrap.current;
    const ro = new ResizeObserver(() => setFitScale(el.clientWidth / size.widthPx));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit, size.widthPx]);

  useEffect(() => {
    if (!doc.current) return;
    const el = doc.current;
    const ro = new ResizeObserver(() => {
      setHeight(el.offsetHeight);
      onPages?.(Math.max(1, Math.ceil((el.offsetHeight - 2) / size.heightPx)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.heightPx, onPages]);

  const scale = fit ? fitScale : zoom;
  return (
    <div ref={wrap} className={fit ? "w-full overflow-hidden" : "mx-auto"} style={{ width: fit ? undefined : size.widthPx * scale, height: height * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: size.widthPx }} className="shadow-paper">
        <ResumeDocument ref={doc} resume={resume} id={printable ? "print-root" : undefined} guides={!fit} plain={fit} />
      </div>
    </div>
  );
}
