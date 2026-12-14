import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site/InfoPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — ResumeCraft AI" },
      { name: "description", content: "How ResumeCraft AI handles your resume data." },
      { property: "og:title", content: "Privacy policy — ResumeCraft AI" },
      { property: "og:description", content: "How ResumeCraft AI handles your resume data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <InfoPage title="Privacy policy">
      <p>This is a starting draft; the site owner should review it before launch.</p>
      <h2>Guest mode</h2>
      <p>Resumes created without an account are stored only in your browser's local storage. They are not sent to our servers.</p>
      <h2>Your control</h2>
      <p>You can delete any resume, or all local data, from the My Resumes page at any time.</p>
      <h2>No selling of data</h2>
      <p>We don't sell personal information.</p>
    </InfoPage>
  ),
});
