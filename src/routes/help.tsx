import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site/InfoPage";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & contact — ResumeCraft AI" },
      { name: "description", content: "How to build, save and download your resume with ResumeCraft AI." },
      { property: "og:title", content: "Help & contact — ResumeCraft AI" },
      { property: "og:description", content: "Guides for building and downloading your resume." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <InfoPage title="Help">
      <h2>Downloading a PDF</h2>
      <p>Click Download PDF, check the final preview, then pick "Save as PDF" as the destination in your browser's dialog. Turn off "Headers and footers" if your browser shows that option. The PDF contains real, selectable text.</p>
      <h2>Where are my drafts?</h2>
      <p>In guest mode, drafts are saved automatically in this browser only. They don't sync between devices and are removed if you clear site data.</p>
      <h2>Writing tips</h2>
      <ul>
        <li>Start each bullet with an action verb (Built, Configured, Led, Analyzed).</li>
        <li>Only include numbers and results you can verify.</li>
        <li>Mirror the wording of the job description where it truthfully matches your experience.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions or feedback? Contact details will be added by the site owner.</p>
    </InfoPage>
  ),
});
