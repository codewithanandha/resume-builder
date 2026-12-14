import type { PageSize } from "@/lib/resume/types";

/**
 * Opens the browser's print dialog limited to #print-root, with the page size set.
 * Choosing "Save as PDF" produces a real text-based PDF (selectable, searchable, clickable links).
 * The suggested file name comes from document.title.
 */
export function printToPdf(fileName: string, pageSize: PageSize) {
  const style = document.createElement("style");
  style.id = "print-page-size";
  style.textContent = `@page { size: ${pageSize === "A4" ? "A4" : "letter"}; margin: 0; } html, body { background: white !important; }`;
  document.getElementById("print-page-size")?.remove();
  document.head.appendChild(style);
  const src = document.getElementById("print-root");
  if (!src) throw new Error("Nothing to print");
  document.getElementById("print-clone")?.remove();
  const clone = document.createElement("div");
  clone.id = "print-clone";
  const copy = src.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  clone.appendChild(copy);
  document.body.appendChild(clone);
  const prevTitle = document.title;
  document.title = fileName;
  const restore = () => {
    document.title = prevTitle;
    style.remove();
    clone.remove();
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
}
