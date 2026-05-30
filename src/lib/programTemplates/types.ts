export type ProgramTemplateRequirementType =
  | "Required"
  | "Elective Slot"
  | "Technical Elective"
  | "Complementary Studies"
  | "Program Option"
  | "Co-op Work Term";

export interface ProgramTemplate {
  template_id: string;
  university: string;
  faculty: string;
  department: string;
  program: string;
  variant: string;
  calendar_year: string | null;
  source_label: string;
  source_url: string;
}

export interface ProgramTemplateCourse {
  template_id: string;
  recommended_year: number;
  recommended_term: string | null;
  course_code: string;
  course_name: string | null;
  requirement_type: ProgramTemplateRequirementType;
  notes: string | null;
}

export interface ProgramTemplateYearTermGroup {
  recommended_year: number;
  recommended_term: string | null;
  courses: ProgramTemplateCourse[];
}

export type ProgramTemplateSourceConfidence = "high" | "medium" | "low";

export interface ProgramTemplateSource {
  source_id: string;
  university: string;
  faculty: string;
  department_or_school: string;
  program: string;
  variant: string;
  degree_label: string | null;
  calendar_year: string | null;
  catoid: string | null;
  poid: string | null;
  source_label: string;
  source_url: string;
  confidence: ProgramTemplateSourceConfidence;
  notes: string | null;
}
