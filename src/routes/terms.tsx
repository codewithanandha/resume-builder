import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site/InfoPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of use — ResumeCraft AI" },
      { name: "description", content: "Terms for using the ResumeCraft AI resume builder." },
      { property: "og:title", content: "Terms of use — ResumeCraft AI" },
      { property: "og:description", content: "Terms for using ResumeCraft AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <InfoPage title="Terms of use">
      <p>This is a starting draft; the site owner should review it before launch.</p>
      <h2>Your content</h2>
      <p>You are responsible for making sure everything on your resume is accurate and truthful.</p>
      <h2>No guarantees</h2>
      <p>ResumeCraft AI does not guarantee interviews, job offers, or how any applicant tracking system will score your resume.</p>
    </InfoPage>
  ),
});
