import { describe, expect, it } from "vitest";
import { formatMonth, formatRange, validateRange } from "./dates";
import { sectionsForProfile } from "./stages";
import { blankResume } from "./store";

describe("date rules", () => {
  it("rejects an end date before the start date", () => {
    expect(validateRange("2024-06", "2024-01")).toBeTruthy();
  });
  it("allows ongoing entries without an end date", () => {
    expect(validateRange("2024-06", "", true)).toBeNull();
  });
  it("shows Present only when current is confirmed", () => {
    expect(formatRange("2023-01", "", { current: true })).toBe("Jan 2023 – Present");
    expect(formatRange("2023-01", "")).toBe("Jan 2023");
  });
  it("labels expected graduation", () => {
    expect(formatRange("2021-08", "2025-05", { expected: true })).toBe("Aug 2021 – Expected May 2025");
  });
  it("never invents a date from empty input", () => {
    expect(formatMonth("")).toBe("");
  });
});

describe("adaptive questionnaire", () => {
  it("does not ask freshers for work experience", () => {
    expect(sectionsForProfile(blankResume({ careerStage: "fresher", experienceLevel: "none" }))).not.toContain("experience");
  });
  it("asks experienced professionals for work experience", () => {
    expect(sectionsForProfile(blankResume({ careerStage: "experienced", experienceLevel: "3to5" }))).toContain("experience");
  });
  it("asks internship applicants for availability", () => {
    expect(sectionsForProfile(blankResume({ careerStage: "intern", applicationType: "internship" }))).toContain("availability");
  });
});
