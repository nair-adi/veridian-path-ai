export type VeridianSignalLevel = "Emerging" | "Foundation" | "Developing" | "Strong";

export type VeridianEvidenceStrength = "Weak" | "Light" | "Moderate" | "Strong";

export type VeridianClaimCaution = "Student-added" | "Saved evidence" | "Planning-only" | "Needs confirmation";

export interface VeridianEvidenceReference {
  label: string;
  sourceType: "catalogue" | "student_course" | "course_input" | "course_map" | "project_feedback" | "program_template" | "student_note";
  sourceId?: string | null;
  courseCode?: string | null;
  strength?: VeridianEvidenceStrength;
  caution?: VeridianClaimCaution;
}

export interface VeridianNextAction {
  title: string;
  reason: string;
  evidenceStrength?: VeridianEvidenceStrength;
  caution?: VeridianClaimCaution;
}
