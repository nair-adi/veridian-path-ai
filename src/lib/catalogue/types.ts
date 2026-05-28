export interface PublicCatalogueCourse {
  university: string;
  faculty: string | null;
  department: string | null;
  subject_code: string;
  course_code: string;
  course_name: string | null;
  units: number | null;
  fee_index: number | null;
  term_availability: string | null;
  schedule_pattern: string | null;
  description: string | null;
  prerequisites_text: string | null;
  corequisites_text: string | null;
  credit_restrictions: string | null;
  source_url: string;
  source_updated_at: string | null;
}
