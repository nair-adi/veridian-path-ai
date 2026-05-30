import { STUDENT_COURSE_TERM_ORDER, STUDENT_COURSE_TERMS } from "@/lib/constants/studentJourney";
import { getProgramTemplates } from "@/lib/programTemplates";
import type { StudentCourseTerm } from "@/lib/constants/studentJourney";
import type {
  JourneyWindow,
  JourneyWindowTerm,
  ProgramTemplateMatchResult,
  ProfileSetupStatus,
  StudentProfileInput,
  StudentProfileValidationResult,
} from "./types";

const normalizeIdentityPart = (value?: string | null) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const isBlank = (value?: string | null) => normalizeIdentityPart(value) === "";

const parseAcademicYearStart = (academicYear: string) => {
  const match = academicYear.trim().match(/^(\d{4})\s*[-–]\s*(\d{4})$/);
  return match ? Number(match[1]) : null;
};

const academicYearFromStart = (startYear: number) => `${startYear}-${startYear + 1}`;

const validateAcademicYear = (value: string) => parseAcademicYearStart(value) !== null;

const compareAcademicYearTerms = (
  leftYear: string,
  leftTerm: StudentCourseTerm,
  rightYear: string,
  rightTerm: StudentCourseTerm,
) => {
  const leftStart = parseAcademicYearStart(leftYear);
  const rightStart = parseAcademicYearStart(rightYear);

  if (leftStart === null || rightStart === null) return 0;
  if (leftStart !== rightStart) return leftStart - rightStart;
  return STUDENT_COURSE_TERM_ORDER[leftTerm] - STUDENT_COURSE_TERM_ORDER[rightTerm];
};

const nextTerm = (academicYear: string, term: StudentCourseTerm): JourneyWindowTerm => {
  const termIndex = STUDENT_COURSE_TERMS.indexOf(term);
  const nextIndex = (termIndex + 1) % STUDENT_COURSE_TERMS.length;
  const currentStart = parseAcademicYearStart(academicYear);
  const nextYearStart = currentStart !== null && nextIndex === 0 ? currentStart + 1 : currentStart;

  return {
    academic_year: nextYearStart === null ? academicYear : academicYearFromStart(nextYearStart),
    term: STUDENT_COURSE_TERMS[nextIndex],
    kind: "future-preview",
  };
};

export const validateStudentProfileInput = (input: StudentProfileInput): StudentProfileValidationResult => {
  const errors: Record<string, string> = {};

  if (isBlank(input.university)) errors.university = "University is required.";
  if (isBlank(input.faculty)) errors.faculty = "Faculty is required.";
  if (input.engineering_stage !== "First Year" && input.engineering_stage !== "Discipline") {
    errors.engineering_stage = "Engineering stage must be First Year or Discipline.";
  }
  if (isBlank(input.start_academic_year)) {
    errors.start_academic_year = "Start academic year is required.";
  } else if (!validateAcademicYear(input.start_academic_year)) {
    errors.start_academic_year = "Use academic year format YYYY-YYYY.";
  }
  if (isBlank(input.current_academic_year)) {
    errors.current_academic_year = "Current academic year is required.";
  } else if (!validateAcademicYear(input.current_academic_year)) {
    errors.current_academic_year = "Use academic year format YYYY-YYYY.";
  }

  if (input.engineering_stage === "Discipline") {
    if (isBlank(input.program)) errors.program = "Program is required for discipline students.";
    if (isBlank(input.variant)) errors.variant = "Variant is required for discipline students.";
  }

  if (
    !errors.start_academic_year &&
    !errors.current_academic_year &&
    compareAcademicYearTerms(
      input.start_academic_year,
      input.start_term,
      input.current_academic_year,
      input.current_term,
    ) > 0
  ) {
    errors.current_term = "Current term must be the same as or after the start term.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const matchActiveProgramTemplate = (input: StudentProfileInput): ProgramTemplateMatchResult => {
  const validation = validateStudentProfileInput(input);
  if (!validation.valid) {
    return {
      status: "pending-template",
      active_template_id: null,
      template: null,
      reason: "Profile input is incomplete.",
    };
  }

  if (input.engineering_stage === "First Year") {
    return {
      status: "pending-template",
      active_template_id: null,
      template: null,
      reason: "Common first-year Engineering template is pending verification.",
    };
  }

  const university = normalizeIdentityPart(input.university);
  const faculty = normalizeIdentityPart(input.faculty);
  const program = normalizeIdentityPart(input.program);
  const variant = normalizeIdentityPart(input.variant);

  const template = getProgramTemplates().find(
    (item) =>
      normalizeIdentityPart(item.university) === university &&
      normalizeIdentityPart(item.faculty) === faculty &&
      normalizeIdentityPart(item.program) === program &&
      normalizeIdentityPart(item.variant) === variant,
  );

  if (!template) {
    return {
      status: "pending-template",
      active_template_id: null,
      template: null,
      reason: "No verified program template matches this profile yet.",
    };
  }

  return {
    status: "matched",
    active_template_id: template.template_id,
    template,
  };
};

export const getNextTerms = (
  currentAcademicYear: string,
  currentTerm: StudentCourseTerm,
  count: number,
): JourneyWindowTerm[] => {
  const terms: JourneyWindowTerm[] = [];
  let cursor: JourneyWindowTerm = {
    academic_year: currentAcademicYear,
    term: currentTerm,
    kind: "future-preview",
  };

  for (let index = 0; index < count; index += 1) {
    cursor = nextTerm(cursor.academic_year, cursor.term);
    terms.push(cursor);
  }

  return terms;
};

export const buildJourneyWindow = (input: StudentProfileInput): JourneyWindow => {
  const start: JourneyWindowTerm = {
    academic_year: input.start_academic_year,
    term: input.start_term,
    kind: "past",
  };
  const current: JourneyWindowTerm = {
    academic_year: input.current_academic_year,
    term: input.current_term,
    kind: "current",
  };

  const terms: JourneyWindowTerm[] = [];
  let cursor = start;

  while (compareAcademicYearTerms(cursor.academic_year, cursor.term, current.academic_year, current.term) < 0) {
    terms.push({ ...cursor, kind: "past" });
    cursor = nextTerm(cursor.academic_year, cursor.term);
  }

  terms.push(current);

  const future = getNextTerms(input.current_academic_year, input.current_term, 2);
  return {
    terms: [...terms, ...future],
    start,
    current,
    future,
  };
};

export const getProfileSetupStatus = (profile: StudentProfileInput): ProfileSetupStatus => {
  const validation = validateStudentProfileInput(profile);
  const templateMatch = matchActiveProgramTemplate(profile);

  return {
    status: validation.valid ? "complete" : "incomplete",
    missing_fields: Object.keys(validation.errors),
    template_match: templateMatch,
  };
};
