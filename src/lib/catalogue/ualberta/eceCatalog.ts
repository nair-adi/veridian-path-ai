import type { PublicCatalogueCourse } from "../types";

const UALBERTA_ECE_SOURCE_URL = "https://apps.ualberta.ca/catalogue/course/ece";

export const normalizeCourseCode = (input: string): string => {
  const cleaned = input
    .trim()
    .toUpperCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");

  if (!cleaned) return "";

  const spacedSubjectMatch = cleaned.match(/^([A-Z](?:\s+[A-Z])+)\s+([0-9]+[A-Z]*)$/);
  if (spacedSubjectMatch) {
    return `${spacedSubjectMatch[1]} ${spacedSubjectMatch[2]}`;
  }

  const compactMatch = cleaned.match(/^([A-Z]+)\s*([0-9]+[A-Z]*)$/);
  if (compactMatch) {
    return `${compactMatch[1]} ${compactMatch[2]}`;
  }

  const suffixSeparatedMatch = cleaned.match(/^([A-Z]+)\s+([0-9]+)\s+([A-Z]+)$/);
  if (suffixSeparatedMatch) {
    return `${suffixSeparatedMatch[1]} ${suffixSeparatedMatch[2]}${suffixSeparatedMatch[3]}`;
  }

  return cleaned;
};

const sparseEceCourse = (courseCode: string): PublicCatalogueCourse => ({
  university: "University of Alberta",
  faculty: null,
  department: null,
  subject_code: "ECE",
  course_code: normalizeCourseCode(courseCode),
  course_name: null,
  units: null,
  fee_index: null,
  term_availability: null,
  schedule_pattern: null,
  description: null,
  prerequisites_text: null,
  corequisites_text: null,
  credit_restrictions: null,
  source_url: UALBERTA_ECE_SOURCE_URL,
  source_updated_at: null,
});

// This is a sparse pilot seed, not the full ECE catalogue. Unknown catalogue facts are intentionally null until manually verified from the official source.
const UALBERTA_ECE_COURSES: PublicCatalogueCourse[] = [
  sparseEceCourse("ECE 201"),
  sparseEceCourse("ECE 202"),
  sparseEceCourse("ECE 203"),
  {
    ...sparseEceCourse("ECE 209A"),
    course_name: "Fundamentals of Electrical Engineering",
    units: 0,
    fee_index: 8,
    term_availability: "EITH/SP/SU",
    schedule_pattern: "3-0-3/2",
    description:
      "Physical concepts of passive circuit elements, Kirchhoff's laws and DC circuit equations. Energy concepts, time domain analysis of AC circuits. Impedance, complex numbers and phasor algebra. AC power concepts, resonance, three phase circuits, introduction to machines.",
    credit_restrictions:
      "Credit may be obtained in only one of ECE 209, E E 239, ECE 202, or E E 240, unless approved by the Department.",
  },
  {
    ...sparseEceCourse("ECE 209B"),
    course_name: "Fundamentals of Electrical Engineering",
    units: 3.8,
    fee_index: 8,
    term_availability: "EITH/SP/SU",
    schedule_pattern: "3-0-3/2",
  },
  sparseEceCourse("ECE 210"),
  sparseEceCourse("ECE 212"),
  sparseEceCourse("ECE 220"),
  sparseEceCourse("ECE 240"),
  sparseEceCourse("ECE 311"),
  sparseEceCourse("ECE 312"),
  sparseEceCourse("ECE 321"),
  sparseEceCourse("ECE 322"),
];

export const getCatalogueCourses = (): PublicCatalogueCourse[] =>
  UALBERTA_ECE_COURSES.map((course) => ({ ...course }));

export const getCourseByCode = (code: string): PublicCatalogueCourse | undefined => {
  const normalizedCode = normalizeCourseCode(code);
  const course = UALBERTA_ECE_COURSES.find((item) => item.course_code === normalizedCode);
  return course ? { ...course } : undefined;
};

export const searchCourses = (query: string): PublicCatalogueCourse[] => {
  const normalizedQuery = normalizeCourseCode(query);
  const textQuery = query.trim().toLowerCase();

  if (!normalizedQuery && !textQuery) return getCatalogueCourses();

  return UALBERTA_ECE_COURSES.filter((course) => {
    const searchableValues = [
      course.university,
      course.faculty,
      course.department,
      course.subject_code,
      course.course_code,
      course.course_name,
      course.term_availability,
      course.schedule_pattern,
      course.description,
      course.prerequisites_text,
      course.corequisites_text,
      course.credit_restrictions,
    ].filter((value): value is string => Boolean(value));

    return searchableValues.some((value) => {
      const normalizedValue = normalizeCourseCode(value);
      return (
        normalizedValue.includes(normalizedQuery) ||
        value.toLowerCase().includes(textQuery)
      );
    });
  }).map((course) => ({ ...course }));
};
