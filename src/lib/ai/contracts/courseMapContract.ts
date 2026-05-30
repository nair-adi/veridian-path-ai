import type { VeridianClaimCaution, VeridianEvidenceReference, VeridianEvidenceStrength } from "./shared";

export type CourseMapSignal = "Strong Signal" | "Moderate Signal" | "Early Signal" | "Weak Signal";

export interface CourseMapRoleContract {
  role: string;
  signal: CourseMapSignal;
  why: string;
  mini_projects: string[];
  resume_bullets: string[];
  evidence?: VeridianEvidenceReference[];
  evidenceStrength?: VeridianEvidenceStrength;
  caution?: VeridianClaimCaution;
}

export interface CourseMapContract {
  summary: string;
  skills: string[];
  roles: CourseMapRoleContract[];
  missing_skills: string[];
  next_steps: string[];
  evidence?: VeridianEvidenceReference[];
  caution?: VeridianClaimCaution;
}
