import type { ReactNode } from "react";
import { SiteLayout } from "./SiteLayout";

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-14 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="text-3xl font-bold text-primary">{title}</h1>
        {children}
      </article>
    </SiteLayout>
  );
}
