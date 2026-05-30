export const STUDENT_COURSE_TERMS = ["Fall", "Winter", "Spring", "Summer"] as const;

export type StudentCourseTerm = (typeof STUDENT_COURSE_TERMS)[number];

export const STUDENT_COURSE_TERM_ORDER: Record<StudentCourseTerm, number> = {
  Fall: 0,
  Winter: 1,
  Spring: 2,
  Summer: 3,
};

export const STUDENT_COURSE_STATUSES = ["Completed", "Current", "Planned", "Exploring"] as const;

export type StudentCourseStatus = (typeof STUDENT_COURSE_STATUSES)[number];

export const STUDENT_COURSE_SOURCES = ["Required", "Elective", "Added by student"] as const;

export type StudentCourseSource = (typeof STUDENT_COURSE_SOURCES)[number];
