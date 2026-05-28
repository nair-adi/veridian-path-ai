export type StudentCourseTerm = "Fall" | "Winter" | "Spring" | "Summer";

export type StudentCourseStatus = "Completed" | "Current" | "Planned" | "Exploring";

export type StudentCourseSource = "Required" | "Elective" | "Added by student";

export interface StudentCourseIdentityInput {
  university?: string | null;
  program?: string | null;
  course_code: string;
  academic_year?: string | null;
  term?: StudentCourseTerm | null;
}

export interface StudentCourseInput extends StudentCourseIdentityInput {
  catalogue_course_code?: string | null;
  course_name?: string | null;
  course_status?: StudentCourseStatus | null;
  course_source?: StudentCourseSource | null;
  selected_from_catalogue?: boolean;
  course_input_id?: string | null;
  latest_course_map_id?: string | null;
}

export interface StudentCourseRow {
  id: string;
  user_id: string;
  university: string | null;
  program: string | null;
  catalogue_course_code: string | null;
  course_code: string;
  course_name: string | null;
  academic_year: string | null;
  term: StudentCourseTerm | null;
  course_status: StudentCourseStatus | null;
  course_source: StudentCourseSource | null;
  selected_from_catalogue: boolean;
  course_input_id: string | null;
  latest_course_map_id: string | null;
  created_at: string;
  updated_at: string;
}
