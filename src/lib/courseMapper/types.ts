export type Signal = "Strong Signal" | "Moderate Signal" | "Early Signal" | "Weak Signal";

export interface CourseInput {
  university: string;
  program: string;
  year_of_study: number;
  course_code: string;
  course_name: string;
  course_description: string;
  syllabus: string;
  career_interests: string[];
}

export interface MappedRole {
  role: string;
  signal: Signal;
  why: string;
  mini_projects: string[];
  resume_bullets: string[];
}

export interface CourseMap {
  summary: string;
  skills: string[];
  roles: MappedRole[];
  missing_skills: string[];
  next_steps: string[];
}
