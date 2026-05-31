import type { ProgramTemplate } from "@/lib/programTemplates";
import type { StudentCourseTerm } from "@/lib/constants/studentJourney";

export type EngineeringStage = "First Year" | "Discipline";

export const STUDENT_PROFILE_YEARS_OF_STUDY = [
  "First Year",
  "Second Year",
  "Third Year",
  "Fourth Year",
  "Fifth Year",
] as const;

export type StudentProfileYearOfStudy = (typeof STUDENT_PROFILE_YEARS_OF_STUDY)[number];

export interface StudentProfileInput {
  university: string;
  faculty: string;
  engineering_stage: EngineeringStage;
  year_of_study?: StudentProfileYearOfStudy | null;
  discipline?: string | null;
  program?: string | null;
  variant?: string | null;
  start_academic_year: string;
  start_term: StudentCourseTerm;
  current_academic_year: string;
  current_term: StudentCourseTerm;
}

export interface StudentProfileUpsertInput extends StudentProfileInput {
  active_template_id?: string | null;
  onboarding_completed_at?: string | null;
}

export interface StudentProfileRow {
  id: string;
  user_id: string;
  university: string;
  faculty: string;
  engineering_stage: EngineeringStage;
  year_of_study: StudentProfileYearOfStudy | null;
  discipline: string | null;
  program: string | null;
  variant: string | null;
  active_template_id: string | null;
  start_academic_year: string;
  start_term: StudentCourseTerm;
  current_academic_year: string;
  current_term: StudentCourseTerm;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentProfileValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type ProgramTemplateMatchResult =
  | {
      status: "matched";
      active_template_id: string;
      template: ProgramTemplate;
    }
  | {
      status: "pending-template";
      active_template_id: null;
      template: null;
      reason: string;
    };

export type JourneyWindowTermKind = "past" | "current" | "future-preview";

export interface JourneyWindowTerm {
  academic_year: string;
  term: StudentCourseTerm;
  kind: JourneyWindowTermKind;
}

export interface JourneyWindow {
  terms: JourneyWindowTerm[];
  start: JourneyWindowTerm;
  current: JourneyWindowTerm;
  future: JourneyWindowTerm[];
}

export interface ProfileSetupStatus {
  status: "complete" | "incomplete";
  missing_fields: string[];
  template_match: ProgramTemplateMatchResult;
}
