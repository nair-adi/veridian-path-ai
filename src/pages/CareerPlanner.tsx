import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Lightbulb,
  MapPin,
  Pencil,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getActiveUserId } from "@/lib/courseMapper/session";
import { loadRecentMaps } from "@/lib/courseMapper/storage";
import type { CourseInput, MappedRole } from "@/lib/courseMapper/types";
import {
  deleteStudentCourse,
  loadStudentCourses,
  updateStudentCourseJourney,
  upsertStudentCourse,
  type StudentCourseJourneyUpdateInput,
  type StudentCourseRow,
  type StudentCourseSource,
  type StudentCourseStatus,
  type StudentCourseTerm,
} from "@/lib/studentCourses";
import {
  STUDENT_COURSE_SOURCES,
  STUDENT_COURSE_STATUSES,
  STUDENT_COURSE_TERMS,
} from "@/lib/constants/studentJourney";
import {
  getProgramTemplateCourses,
  getProgramTemplateSources,
  getProgramTemplates,
  type ProgramTemplateCourse,
} from "@/lib/programTemplates";
import {
  buildJourneyWindow,
  loadStudentProfile,
  matchActiveProgramTemplate,
  upsertStudentProfile,
  type StudentProfileRow,
  type StudentProfileUpsertInput,
} from "@/lib/studentProfile";
import {
  STUDENT_PROFILE_YEARS_OF_STUDY,
  type StudentProfileYearOfStudy,
} from "@/lib/studentProfile/types";
import { deriveEngineeringStageFromYearOfStudy } from "@/lib/studentProfile/onboarding";
import { toast } from "@/hooks/use-toast";

type CourseStatus = "completed" | "current" | "planned";
type CourseSource = "required" | "elective" | "manual";

interface JourneyCourse {
  code: string;
  name: string;
  status: CourseStatus;
  source: CourseSource;
  evidence: string[];
}

interface SemesterBlock {
  id: number;
  name: string;
  status: CourseStatus;
  courses: JourneyCourse[];
}

interface PathwaySignal {
  cluster: string;
  level: "Foundation evidence" | "Emerging signal" | "Supports exploration";
  evidenceStatus: {
    label: string;
    state: "Strong" | "Present" | "Emerging" | "Developing" | "Light" | "Needed" | "Missing" | "Future layer" | "Not connected yet";
  }[];
  evidenceCourses: string[];
  evidence: string[];
  missingSkills: string[];
  note: string;
}

interface WhatIfCourse {
  id: string;
  code: string;
  name: string;
  source: CourseSource;
  addedSkills: string[];
  impact: string;
  strengthens: string[];
  project: string;
}

interface ProjectSuggestion {
  title: string;
  pathway: string;
  evidence: string[];
  builds: string[];
  outcome: string;
}

interface SavedCourseMapRow {
  id: string;
  summary?: string | null;
  created_at: string;
  skills?: string[] | null;
  roles?: MappedRole[] | null;
  missing_skills?: string[] | null;
  course_inputs?: CourseInput | CourseInput[] | null;
}

interface SavedCourseEvidence {
  id: string;
  code: string;
  name: string;
  evidence: string[];
  roles: MappedRole[];
  missingSkills: string[];
  createdAt: string;
}

interface StudentJourneyCourse {
  row: StudentCourseRow;
  evidence: string[];
  evidenceId: string | null;
}

interface StudentJourneyGroup {
  id: string;
  name: string;
  note?: string;
  academic_year?: string | null;
  term?: StudentCourseTerm | null;
  kind?: "past" | "current" | "future-preview" | "outside-profile" | "unscheduled";
  suggestedCourses?: ProgramTemplateCourse[];
  courses: StudentJourneyCourse[];
}

interface TemplateSuggestionWithTerm {
  course: ProgramTemplateCourse;
  academic_year: string | null;
  term: StudentCourseTerm | null;
  termLabel: string;
}

interface StudentJourneyEditForm {
  course_status: StudentCourseStatus | "none";
  academic_year: string;
  term: StudentCourseTerm | "none";
  course_source: StudentCourseSource | "none";
}

interface EmptyTermAddForm {
  course_code: string;
  course_name: string;
}

type ProfileForm = Omit<StudentProfileUpsertInput, "program" | "variant" | "discipline"> & {
  program: string | null;
  variant: string | null;
  discipline: string | null;
};

interface ProfileProgramPathwayOption {
  id: string;
  label: string;
  program: string;
  variant: string;
  templateId?: string;
  calendarYear?: string | null;
  catoid?: string | null;
  confidence?: string;
  sourceRank: number;
}

const statusStyle: Record<CourseStatus, string> = {
  completed: "bg-primary text-primary-foreground",
  current: "bg-secondary text-secondary-foreground",
  planned: "bg-muted text-muted-foreground",
};

const sourceVariant: Record<CourseSource, "default" | "secondary" | "outline"> = {
  required: "default",
  elective: "secondary",
  manual: "outline",
};

const sourceLabel: Record<CourseSource, string> = {
  required: "Required",
  elective: "Elective",
  manual: "Added by student",
};

const evidenceStateVariant = (
  state: PathwaySignal["evidenceStatus"][number]["state"]
): "default" | "secondary" | "outline" => {
  if (state === "Strong" || state === "Present") return "default";
  if (state === "Emerging" || state === "Developing") return "secondary";
  return "outline";
};

const DEFAULT_VISIBLE_COURSES = 4;
const DEFAULT_VISIBLE_SKILLS = 4;
const TEMPLATE_SUGGESTION_BATCH_SIZE = 6;
const QUALIFYING_YEAR_TEMPLATE_ID = "ualberta-engineering-qualifying-year";

const yearOfStudyFromProfile = (profile: StudentProfileRow): StudentProfileYearOfStudy =>
  profile.year_of_study ?? (profile.engineering_stage === "First Year" ? "First Year" : "Second Year");

const defaultProfileForm = (): ProfileForm => ({
  university: "University of Alberta",
  faculty: "Faculty of Engineering",
  engineering_stage: "First Year",
  year_of_study: "First Year",
  discipline: null,
  program: null,
  variant: null,
  start_academic_year: "",
  start_term: "Fall",
  current_academic_year: "",
  current_term: "Fall",
});

const profileRowToForm = (profile: StudentProfileRow): ProfileForm => ({
  university: profile.university,
  faculty: profile.faculty,
  engineering_stage: profile.engineering_stage,
  year_of_study: yearOfStudyFromProfile(profile),
  discipline: profile.discipline,
  program: profile.program,
  variant: profile.variant,
  start_academic_year: profile.start_academic_year,
  start_term: profile.start_term,
  current_academic_year: profile.current_academic_year,
  current_term: profile.current_term,
  active_template_id: profile.active_template_id,
  onboarding_completed_at: profile.onboarding_completed_at,
});

const normalizeIdentityPart = (value?: string | number | null) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const normalizeCourseCode = (value?: string | null) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, "");

const uniqueItems = (items: string[]) => Array.from(new Set(items.filter(Boolean)));

const parseAcademicYearStart = (academicYear?: string | null) => {
  const match = String(academicYear ?? "").trim().match(/^(\d{4})\s*[-–]\s*(\d{4})$/);
  return match ? Number(match[1]) : null;
};

const programPathwayKey = (program?: string | null, variant?: string | null) =>
  `${normalizeIdentityPart(program)}|${normalizeIdentityPart(variant)}`;

const isDisciplineProgramPathway = (program?: string | null, variant?: string | null) => {
  const normalizedProgram = normalizeIdentityPart(program);
  const normalizedVariant = normalizeIdentityPart(variant);

  if (normalizedVariant === "qualifying year") return false;
  if (normalizedProgram === "bachelor of science in engineering" && normalizedVariant !== "qualifying year") return false;

  return true;
};

const normalizeProgramPathwayVariant = (variant: string, isCoopProgram: boolean) => {
  const normalizedVariant = variant.trim();
  const variantWithoutBase = normalizedVariant.replace(/\s*\(base\)$/i, "").trim();

  if (isCoopProgram && /^base$/i.test(normalizedVariant)) return "Co-op";
  if (/^traditional$/i.test(variantWithoutBase)) return "Traditional";
  if (isCoopProgram && /^software option$/i.test(normalizedVariant)) return "Software Co-op";
  if (/^nanoscale system design option$/i.test(normalizedVariant)) return "Nano";

  const planMatch = normalizedVariant.match(/^(Plan\s+[IVX]+)\s*-\s*(.+)$/i);
  if (isCoopProgram && planMatch) return `Co-op ${planMatch[1]} — ${planMatch[2]}`;
  if (isCoopProgram && /^Plan\s+[IVX]+$/i.test(normalizedVariant)) return `Co-op ${normalizedVariant}`;
  if (isCoopProgram && /Option$/i.test(variantWithoutBase)) return `Co-op — ${variantWithoutBase}`;

  return variantWithoutBase;
};

const programPathwayLabel = (program?: string | null, variant?: string | null) =>
  (() => {
    const rawProgram = program?.trim() ?? "";
    const rawVariant = variant?.trim() ?? "";
    if (!rawProgram && !rawVariant) return "";

    const programWithoutDegree = rawProgram.replace(/^Bachelor of Science in\s+/i, "").trim();
    const isCoopProgram = /\sCo-op$/i.test(programWithoutDegree);
    const displayProgram = programWithoutDegree.replace(/\sCo-op$/i, "").trim();
    const displayVariant = rawVariant ? normalizeProgramPathwayVariant(rawVariant, isCoopProgram) : "";

    return [displayProgram, displayVariant].filter(Boolean).join(" — ");
  })();

const profileProgramPathwayOptionScore = (option: ProfileProgramPathwayOption) => {
  if (option.templateId) return 500;

  let score = 0;
  if (option.catoid === "69" || option.calendarYear === "2026-2027") score += 100;
  if (option.confidence === "high") score += 50;
  if (option.catoid === "56") score -= 10;
  score -= option.sourceRank / 1000;

  return score;
};

const matchingEvidence = (course: SavedCourseEvidence, phrases: string[]) => {
  const normalizedPhrases = phrases.map(normalizeIdentityPart);
  return course.evidence.filter((skill) => normalizedPhrases.includes(normalizeIdentityPart(skill)));
};

const hasAnyEvidencePhrase = (course: SavedCourseEvidence, phrases: string[]) =>
  matchingEvidence(course, phrases).length > 0;

const getSavedCourseInput = (row: SavedCourseMapRow): CourseInput | null => {
  const input = Array.isArray(row.course_inputs) ? row.course_inputs[0] : row.course_inputs;
  if (!input) return null;

  return {
    university: input.university || "",
    program: input.program || "",
    year_of_study: Number(input.year_of_study || 1),
    course_code: input.course_code || "",
    course_name: input.course_name || "",
    course_description: input.course_description || "",
    syllabus: input.syllabus || "",
    career_interests: Array.isArray(input.career_interests) ? input.career_interests : [],
  };
};

const savedCourseIdentity = (row: SavedCourseMapRow) => {
  const input = getSavedCourseInput(row);
  if (!input) return `map:${row.id}`;

  const university = normalizeIdentityPart(input.university);
  const program = normalizeIdentityPart(input.program);
  const courseCode = normalizeIdentityPart(input.course_code);
  const courseName = normalizeIdentityPart(input.course_name);

  if (courseCode) return `${university}|${program}|code:${courseCode}`;
  return `${university}|${program}|name:${courseName}`;
};

const dedupeSavedCourseMaps = (rows: SavedCourseMapRow[]) => {
  const seen = new Set<string>();
  const uniqueRows: SavedCourseMapRow[] = [];

  rows.forEach((row) => {
    const key = savedCourseIdentity(row);
    if (seen.has(key)) return;

    seen.add(key);
    uniqueRows.push(row);
  });

  return uniqueRows;
};

const savedRowToCourseEvidence = (row: SavedCourseMapRow): SavedCourseEvidence => {
  const input = getSavedCourseInput(row);
  return {
    id: row.id,
    code: input?.course_code || "Saved course",
    name: input?.course_name || row.summary || "Saved course map",
    evidence: uniqueItems(row.skills || []),
    roles: Array.isArray(row.roles) ? row.roles : [],
    missingSkills: uniqueItems(row.missing_skills || []),
    createdAt: row.created_at,
  };
};

const savedRowsToCourseEvidence = (rows: SavedCourseMapRow[]): SavedCourseEvidence[] =>
  rows.map(savedRowToCourseEvidence);

const findSavedMapForStudentCourse = (course: StudentCourseRow, savedRows: SavedCourseMapRow[]) => {
  if (course.latest_course_map_id) {
    const linked = savedRows.find((row) => row.id === course.latest_course_map_id);
    if (linked) return linked;
  }

  const courseCode = normalizeIdentityPart(course.course_code);
  if (courseCode) {
    const codeMatch = savedRows.find((row) => {
      const input = getSavedCourseInput(row);
      return normalizeIdentityPart(input?.course_code) === courseCode;
    });
    if (codeMatch) return codeMatch;
  }

  const courseName = normalizeIdentityPart(course.course_name);
  if (courseName) {
    return savedRows.find((row) => {
      const input = getSavedCourseInput(row);
      return normalizeIdentityPart(input?.course_name) === courseName;
    });
  }

  return undefined;
};

const findSavedMapForTemplateCourse = (course: ProgramTemplateCourse, savedRows: SavedCourseMapRow[]) => {
  const courseCode = normalizeCourseCode(course.course_code);
  if (courseCode) {
    const codeMatch = savedRows.find((row) => {
      const input = getSavedCourseInput(row);
      return normalizeCourseCode(input?.course_code) === courseCode;
    });
    if (codeMatch) return codeMatch;
  }

  const courseName = normalizeIdentityPart(course.course_name);
  if (courseName) {
    return savedRows.find((row) => {
      const input = getSavedCourseInput(row);
      return normalizeIdentityPart(input?.course_name) === courseName;
    });
  }

  return undefined;
};

const coursesMatchByCodeOrName = (
  left: { course_code?: string | null; course_name?: string | null },
  right: { course_code?: string | null; course_name?: string | null },
) => {
  const leftCode = normalizeCourseCode(left.course_code);
  const rightCode = normalizeCourseCode(right.course_code);
  if (leftCode && rightCode) return leftCode === rightCode;

  const leftName = normalizeIdentityPart(left.course_name);
  const rightName = normalizeIdentityPart(right.course_name);
  return Boolean(leftName && rightName && leftName === rightName);
};

const courseMatchKey = (course: { course_code?: string | null; course_name?: string | null }) => {
  const courseCode = normalizeCourseCode(course.course_code);
  if (courseCode) return `code:${courseCode}`;

  const courseName = normalizeIdentityPart(course.course_name);
  return courseName ? `name:${courseName}` : "";
};

const isWorkExperienceCourse = (course: {
  course_code?: string | null;
  course_name?: string | null;
  requirement_type?: string | null;
}) => {
  const courseCode = normalizeCourseCode(course.course_code);
  const courseName = normalizeIdentityPart(course.course_name);
  const requirementType = normalizeIdentityPart(course.requirement_type);

  return (
    courseCode.startsWith("wkexp") ||
    courseName.includes("work experience") ||
    requirementType === "co-op work term"
  );
};

const termStateFromGroupKind = (kind?: StudentJourneyGroup["kind"]) => {
  if (kind === "past") return "Completed";
  if (kind === "current") return "Ongoing timeline";
  if (kind === "unscheduled") return "Unscheduled";
  return "Planned timeline";
};

const termStateBadgeVariant = (kind?: StudentJourneyGroup["kind"]): "default" | "secondary" | "outline" => {
  if (kind === "past") return "default";
  if (kind === "current") return "secondary";
  return "outline";
};

const timelineBubbleClass = (kind?: StudentJourneyGroup["kind"]) => {
  if (kind === "past") return "bg-primary text-primary-foreground";
  if (kind === "current") return "bg-secondary text-secondary-foreground ring-2 ring-primary/25";
  return "border border-border bg-background text-muted-foreground";
};

const studentCoursesToEvidence = (courses: StudentCourseRow[], savedRows: SavedCourseMapRow[]) =>
  courses
    .map((course) => {
      const match = findSavedMapForStudentCourse(course, savedRows);
      return match ? savedRowToCourseEvidence(match) : null;
    })
    .filter((course): course is SavedCourseEvidence => Boolean(course));

const groupStudentCourses = (courses: StudentCourseRow[], savedRows: SavedCourseMapRow[]): StudentJourneyGroup[] => {
  const groups = new Map<string, StudentJourneyGroup>();

  courses.forEach((course) => {
    const isUnscheduled = !course.academic_year || !course.term;
    const id = isUnscheduled ? "unscheduled-exploring" : `${course.academic_year}-${course.term}`;
    const name = isUnscheduled ? "Unscheduled / Exploring" : `${course.academic_year} ${course.term}`;
    const match = findSavedMapForStudentCourse(course, savedRows);
    const evidence = match ? uniqueItems(match.skills || []) : [];

    if (!groups.has(id)) {
      groups.set(id, {
        id,
        name,
        note: isUnscheduled
          ? "Courses here were explicitly added to your journey but do not yet have a year and term."
          : undefined,
        courses: [],
      });
    }

    groups.get(id)?.courses.push({
      row: course,
      evidence,
      evidenceId: match?.id ?? null,
    });
  });

  return Array.from(groups.values());
};

const termGroupId = (academicYear: string, term: StudentCourseTerm) => `${academicYear}-${term}`;

const makeStudentJourneyCourse = (
  course: StudentCourseRow,
  savedRows: SavedCourseMapRow[],
): StudentJourneyCourse => {
  const match = findSavedMapForStudentCourse(course, savedRows);
  return {
    row: course,
    evidence: match ? uniqueItems(match.skills || []) : [],
    evidenceId: match?.id ?? null,
  };
};

const buildProfileJourneySkeletonGroups = (
  profile: StudentProfileRow,
  courses: StudentCourseRow[],
  savedRows: SavedCourseMapRow[],
  templateCourses: ProgramTemplateCourse[],
): StudentJourneyGroup[] => {
  const journeyWindow = buildJourneyWindow(profile);
  const groups = new Map<string, StudentJourneyGroup>();

  journeyWindow.terms.forEach((term) => {
    const id = termGroupId(term.academic_year, term.term);
    groups.set(id, {
      id,
      name: `${term.academic_year} ${term.term}`,
      academic_year: term.academic_year,
      term: term.term,
      kind: term.kind,
      courses: [],
      suggestedCourses: [],
    });
  });

  courses.forEach((course) => {
    if (!course.academic_year || !course.term) return;

    const id = termGroupId(course.academic_year, course.term);
    if (!groups.has(id)) {
      groups.set(id, {
        id,
        name: `${course.academic_year} ${course.term}`,
        academic_year: course.academic_year,
        term: course.term,
        kind: "outside-profile",
        note: "This term contains explicitly added courses outside your current profile timeline.",
        courses: [],
        suggestedCourses: [],
      });
    }

    groups.get(id)?.courses.push(makeStudentJourneyCourse(course, savedRows));
  });

  const startYear = parseAcademicYearStart(profile.start_academic_year);
  if (startYear !== null) {
    templateCourses.forEach((course) => {
      groups.forEach((group) => {
        if (!group.academic_year || !group.term) return;
        const groupStartYear = parseAcademicYearStart(group.academic_year);
        if (groupStartYear === null) return;

        const recommendedYear = groupStartYear - startYear + 1;
        if (course.recommended_year === recommendedYear && course.recommended_term === group.term) {
          group.suggestedCourses?.push(course);
        }
      });
    });
  }

  const unscheduledCourses = courses.filter((course) => !course.academic_year || !course.term);
  if (unscheduledCourses.length > 0) {
    groups.set("unscheduled-exploring", {
      id: "unscheduled-exploring",
      name: "Unscheduled / Exploring",
      kind: "unscheduled",
      note: "Courses here were explicitly added to your journey but do not yet have a year and term.",
      courses: unscheduledCourses.map((course) => makeStudentJourneyCourse(course, savedRows)),
      suggestedCourses: [],
    });
  }

  return Array.from(groups.values());
};

const editFormFromStudentCourse = (course: StudentCourseRow): StudentJourneyEditForm => ({
  course_status: course.course_status ?? "none",
  academic_year: course.academic_year ?? "",
  term: course.term ?? "none",
  course_source: course.course_source ?? "none",
});

const SYSTEM_SKILL_PHRASES = [
  "C Programming",
  "Programming",
  "Software Development",
  "Memory Management",
  "Pointers",
  "Debugging",
  "Testing",
  "Modular Programming",
  "Version Control",
  "Command-Line Development",
  "Software Tools",
  "Data Structures",
];

const BEHAVIOR_SKILL_PHRASES = [
  "Human Behavior",
  "Cognition",
  "Memory",
  "Learning",
  "Perception",
  "Motivation",
  "Emotion",
  "Social Behavior",
  "Behavioral Interpretation",
  "Psychological Experiments",
  "Personality",
  "Development",
  "Research Methods",
  "User Research",
];

const DATA_SKILL_PHRASES = [
  "Statistics",
  "Statistical Analysis",
  "Regression",
  "SQL",
  "Data Analysis",
  "Data Visualization",
  "Dataset",
  "Dataset Analysis",
  "Database",
  "Databases",
  "Data Modeling",
  "Query Design",
  "R",
  "Excel",
];

const BUSINESS_SKILL_PHRASES = [
  "Business",
  "Economics",
  "Market Analysis",
  "Market Data",
  "Pricing Analysis",
  "Strategy",
  "Decision Modeling",
  "Incentives",
  "Competitive Analysis",
  "Market Sizing",
];

const PRODUCT_SKILL_PHRASES = [
  "Human Behavior",
  "User Research",
  "Problem Solving",
  "Programming",
  "C Programming",
  "Prototype Evaluation",
  "Usability Testing",
  "User Observation",
];

const CYBER_FOUNDATION_SKILL_PHRASES = [
  "C Programming",
  "Memory Management",
  "Pointers",
  "Debugging",
  "Testing",
  "Command-Line Development",
  "Software Tools",
];

const pathwayDefinitions = [
  {
    cluster: "Software & Systems",
    skillPhrases: SYSTEM_SKILL_PHRASES,
    rolePhrases: ["Software Engineer", "Systems Programmer", "Embedded Software Developer"],
    missingFallback: ["Applied implementation artifact", "Versioned portfolio project", "Technical debugging write-up"],
  },
  {
    cluster: "Data & Insights",
    skillPhrases: DATA_SKILL_PHRASES,
    rolePhrases: [],
    missingFallback: ["Dataset analysis", "Data storytelling", "Dashboard or written insight artifact"],
  },
  {
    cluster: "Human Behavior & Research",
    skillPhrases: BEHAVIOR_SKILL_PHRASES,
    rolePhrases: ["UX Researcher", "Behavioral Research Assistant", "Market Research Analyst", "Consumer Insights Analyst", "HR / People Analytics"],
    missingFallback: ["Survey design", "User observation protocol", "Behavioral case study"],
  },
  {
    cluster: "Product & Innovation",
    skillPhrases: PRODUCT_SKILL_PHRASES,
    rolePhrases: [],
    missingFallback: ["User interviews", "Product requirements", "Prototype testing", "User needs analysis"],
    useSavedMissingSkills: false,
  },
  {
    cluster: "Business & Strategy",
    skillPhrases: BUSINESS_SKILL_PHRASES,
    rolePhrases: [],
    missingFallback: ["Market sizing", "Competitive analysis", "Decision memo"],
  },
  {
    cluster: "Cybersecurity & Risk",
    skillPhrases: CYBER_FOUNDATION_SKILL_PHRASES,
    rolePhrases: ["Cybersecurity Analyst"],
    missingFallback: ["Networks", "Threat modeling", "Secure coding review", "Risk assessment"],
    level: "Supports exploration" as const,
    useSavedMissingSkills: false,
  },
];

const buildSavedPathwaySignals = (courses: SavedCourseEvidence[]): PathwaySignal[] => {
  const allMissing = uniqueItems(courses.flatMap((course) => course.missingSkills));
  // One course can miss a skill that another course in the journey covers.
  const demonstratedSkills = new Set(courses.flatMap((course) => course.evidence).map(normalizeIdentityPart));
  const signals = pathwayDefinitions
    .map((definition): PathwaySignal | null => {
      const matchedCourses = courses.filter((course) => {
        const normalizedRoles = course.roles.map((role) => normalizeIdentityPart(role.role));
        const normalizedRolePhrases = definition.rolePhrases.map(normalizeIdentityPart);
        return (
          hasAnyEvidencePhrase(course, definition.skillPhrases) ||
          normalizedRoles.some((role) => normalizedRolePhrases.includes(role))
        );
      });

      if (matchedCourses.length === 0) return null;

      const evidence = uniqueItems(matchedCourses.flatMap((course) => matchingEvidence(course, definition.skillPhrases))).slice(0, 6);
      const evidenceCourses = matchedCourses.map((course) => course.code).filter(Boolean);
      const missingSkills = uniqueItems([
        ...(definition.useSavedMissingSkills === false ? [] : matchedCourses.flatMap((course) => course.missingSkills)),
        ...definition.missingFallback,
      ])
        .filter((skill) => !demonstratedSkills.has(normalizeIdentityPart(skill)))
        .slice(0, 4);
      const level: PathwaySignal["level"] = definition.level ?? (matchedCourses.length > 1 ? "Foundation evidence" : "Emerging signal");

      return {
        cluster: definition.cluster,
        level,
        evidenceStatus: [
          { label: "Saved course evidence", state: matchedCourses.length > 1 ? "Present" : "Emerging" },
          { label: "Foundation evidence", state: evidence.length >= 4 ? "Strong" : "Emerging" },
          { label: "Applied project proof", state: "Needed" },
          { label: "Transcript status", state: "Not connected yet" },
        ],
        evidenceCourses,
        evidence,
        missingSkills,
        note: `Saved course evidence supports exploration toward ${definition.cluster}. This is based on saved course maps, not a guaranteed career match.`,
      };
    })
    .filter((signal): signal is PathwaySignal => Boolean(signal));

  if (signals.length > 0) return signals;

  return [
    {
      cluster: "Saved Course Evidence",
      level: "Supports exploration",
      evidenceStatus: [
        { label: "Saved course evidence", state: "Present" },
        { label: "Foundation evidence", state: "Emerging" },
        { label: "Applied project proof", state: "Needed" },
        { label: "Transcript status", state: "Not connected yet" },
      ],
      evidenceCourses: courses.map((course) => course.code),
      evidence: uniqueItems(courses.flatMap((course) => course.evidence)).slice(0, 6),
      missingSkills: uniqueItems([...allMissing, "Applied project artifact", "Reflection on course evidence"]).slice(0, 4),
      note: "Saved course evidence supports exploration toward future pathway signals. This is based on saved course maps, not a guaranteed career match.",
    },
  ];
};

const buildSavedProjectSuggestions = (courses: SavedCourseEvidence[]): ProjectSuggestion[] => {
  const savedCourseCodes = courses.map((course) => course.code).filter(Boolean);
  const allSkills = uniqueItems(courses.flatMap((course) => course.evidence));
  const allMissing = uniqueItems(courses.flatMap((course) => course.missingSkills));
  const projects: ProjectSuggestion[] = [];
  const systemsCourses = courses.filter((course) => hasAnyEvidencePhrase(course, SYSTEM_SKILL_PHRASES));
  const behaviorCourses = courses.filter((course) => hasAnyEvidencePhrase(course, BEHAVIOR_SKILL_PHRASES));
  const dataCourses = courses.filter((course) => hasAnyEvidencePhrase(course, DATA_SKILL_PHRASES));

  if (systemsCourses.length > 0) {
    projects.push({
      title: "Saved Evidence Systems Portfolio Artifact",
      pathway: "Software & Systems",
      evidence: uniqueItems([
        ...systemsCourses.map((course) => course.code),
        ...systemsCourses.flatMap((course) => matchingEvidence(course, SYSTEM_SKILL_PHRASES)),
      ]).slice(0, 5),
      builds: ["Applied debugging evidence", "Versioned portfolio artifact", "Technical reflection"],
      outcome: "Create a small implementation or debugging artifact that connects directly to saved course evidence from your journey.",
    });
  }

  if (behaviorCourses.length > 0) {
    projects.push({
      title: "Saved Evidence Behavioral Observation Brief",
      pathway: "Human Behavior & Research",
      evidence: uniqueItems([
        ...behaviorCourses.map((course) => course.code),
        ...behaviorCourses.flatMap((course) => matchingEvidence(course, BEHAVIOR_SKILL_PHRASES)),
      ]).slice(0, 5),
      builds: ["Observation protocol", "Behavioral interpretation", "Research reflection"],
      outcome: "Write a brief observation or UX research note that uses saved course evidence to support exploration toward behavioral research.",
    });
  }

  if (systemsCourses.length > 0 && behaviorCourses.length > 0) {
    projects.push({
      title: "Saved Evidence Product Discovery Brief",
      pathway: "Product & Innovation",
      evidence: uniqueItems([
        ...systemsCourses.map((course) => course.code),
        ...behaviorCourses.map((course) => course.code),
        ...systemsCourses.flatMap((course) => matchingEvidence(course, ["C Programming", "Programming"])),
        ...behaviorCourses.flatMap((course) => matchingEvidence(course, ["Human Behavior", "Cognition"])),
      ]).slice(0, 6),
      builds: ["Product requirements", "User needs analysis", "Prototype testing plan"],
      outcome: "Use saved programming foundation and human behavior foundation to define a small student-facing product idea, identify user needs, and outline a lightweight prototype test. This supports exploration toward product work and is not a confirmed transcript.",
    });
  }

  if (dataCourses.length > 0) {
    projects.push({
      title: "Saved Evidence Data Analysis Example Project",
      pathway: "Data & Insights",
      evidence: uniqueItems([
        ...dataCourses.map((course) => course.code),
        ...dataCourses.flatMap((course) => matchingEvidence(course, DATA_SKILL_PHRASES)),
      ]).slice(0, 5),
      builds: ["Example project idea", "Applied analysis evidence", "Data storytelling"],
      outcome: "Create an example analysis artifact only if saved course evidence includes data, statistics, SQL, or database skills.",
    });
  }

  if (projects.length > 0) return projects;

  return [
    {
      title: "Saved Course Evidence Project",
      pathway: "Example project idea",
      evidence: uniqueItems([...savedCourseCodes, ...allSkills]).slice(0, 5),
      builds: uniqueItems(["Example project idea", ...allMissing, "Applied reflection"]).slice(0, 4),
      outcome: "Turn one saved course map into a small artifact that documents what the saved course evidence supports and what skills still need strengthening.",
    },
  ];
};

const courseJourney: SemesterBlock[] = [
  {
    id: 1,
    name: "Fall 2024",
    status: "completed",
    courses: [
      {
        code: "CMPUT 201",
        name: "Practical Programming Methodology",
        status: "completed",
        source: "required",
        evidence: ["C Programming", "Memory Management", "Testing", "Command-Line Development"],
      },
      {
        code: "STAT 151",
        name: "Introduction to Applied Statistics",
        status: "completed",
        source: "required",
        evidence: ["Probability", "Regression", "Data Interpretation", "Research Methods"],
      },
      {
        code: "ENGL 199",
        name: "Writing for Technical Audiences",
        status: "completed",
        source: "required",
        evidence: ["Technical Writing", "Communication", "Argument Structure", "Revision"],
      },
      {
        code: "MATH 125",
        name: "Linear Algebra I",
        status: "completed",
        source: "required",
        evidence: ["Linear Algebra", "Matrix Reasoning", "Problem Solving", "Proof Skills"],
      },
      {
        code: "PSYCO 104",
        name: "Basic Psychological Processes",
        status: "completed",
        source: "elective",
        evidence: ["Cognition", "Memory", "Learning", "Motivation", "Human Behavior"],
      },
      {
        code: "INT D 101",
        name: "Student-Led Career Exploration",
        status: "completed",
        source: "manual",
        evidence: ["Career Reflection", "Interest Mapping", "Goal Setting", "Portfolio Planning"],
      },
    ],
  },
  {
    id: 2,
    name: "Winter 2025",
    status: "current",
    courses: [
      {
        code: "PSYCO 104",
        name: "Basic Psychological Processes",
        status: "current",
        source: "elective",
        evidence: ["Cognition", "Memory", "Learning", "Motivation", "Human Behavior"],
      },
      {
        code: "CMPUT 272",
        name: "Formal Systems and Logic",
        status: "current",
        source: "required",
        evidence: ["Problem Solving", "Logic", "Discrete Structures", "Reasoning"],
      },
    ],
  },
  {
    id: 3,
    name: "Fall 2025",
    status: "planned",
    courses: [
      {
        code: "CMPUT 291",
        name: "Introduction to File and Database Management",
        status: "planned",
        source: "required",
        evidence: ["SQL", "Data Modeling", "Query Design", "Databases"],
      },
      {
        code: "ECON 281",
        name: "Intermediate Microeconomic Theory",
        status: "planned",
        source: "manual",
        evidence: ["Incentives", "Market Analysis", "Decision Modeling"],
      },
    ],
  },
];

const pathwaySignals: PathwaySignal[] = [
  {
    cluster: "Software & Systems",
    level: "Foundation evidence",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Strong" },
      { label: "Applied method evidence", state: "Developing" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Future layer" },
    ],
    evidenceCourses: ["CMPUT 201", "CMPUT 272"],
    evidence: ["C Programming", "Testing", "Memory Management", "Logic"],
    missingSkills: ["Larger implementation project", "Versioned portfolio artifact", "Systems debugging write-up"],
    note: "Completed programming evidence supports exploration toward software and systems roles, with applied project depth still needed.",
  },
  {
    cluster: "Data & Insights",
    level: "Emerging signal",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Emerging" },
      { label: "Applied analysis evidence", state: "Needed" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Future layer" },
    ],
    evidenceCourses: ["STAT 151", "CMPUT 291"],
    evidence: ["Regression", "Data Interpretation", "SQL", "Data Modeling"],
    missingSkills: ["Dashboarding", "Data storytelling", "End-to-end dataset analysis"],
    note: "Statistics plus planned database work could strengthen a data pathway once applied analysis artifacts exist.",
  },
  {
    cluster: "Human Behavior & Research",
    level: "Emerging signal",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Emerging" },
      { label: "Applied method evidence", state: "Developing" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Future layer" },
    ],
    evidenceCourses: ["PSYCO 104", "STAT 151"],
    evidence: ["Cognition", "Memory", "Motivation", "Research Methods"],
    missingSkills: ["Survey design", "User observation protocol", "Behavioral case study"],
    note: "Psychology coursework provides foundation evidence for behavioral research, UX research, and consumer insight exploration.",
  },
  {
    cluster: "Product & Innovation",
    level: "Supports exploration",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Light" },
      { label: "Applied discovery evidence", state: "Missing" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Future layer" },
    ],
    evidenceCourses: ["CMPUT 201", "PSYCO 104"],
    evidence: ["Programming foundations", "Human Behavior", "Problem Framing"],
    missingSkills: ["User interviews", "Prototype testing", "Product requirements document"],
    note: "Technical and behavioral foundations support exploration toward product work, but role-specific methods are still light.",
  },
  {
    cluster: "Business & Strategy",
    level: "Supports exploration",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Light" },
      { label: "Applied analysis evidence", state: "Missing" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Future layer" },
    ],
    evidenceCourses: ["ECON 281", "STAT 151"],
    evidence: ["Incentives", "Market Analysis", "Regression"],
    missingSkills: ["Market sizing", "Competitive analysis", "Decision memo"],
    note: "Planned economics plus statistics could open business/data/finance exploration after applied analysis work.",
  },
  {
    cluster: "Cybersecurity & Risk",
    level: "Supports exploration",
    evidenceStatus: [
      { label: "Foundation evidence", state: "Light" },
      { label: "Applied security evidence", state: "Missing" },
      { label: "Project proof", state: "Needed" },
      { label: "Market/job alignment", state: "Not connected yet" },
    ],
    evidenceCourses: ["CMPUT 201", "CMPUT 272"],
    evidence: ["Low-level programming", "Logic", "Testing"],
    missingSkills: ["Networks", "Threat modeling", "Secure coding review"],
    note: "Systems foundations may support future cybersecurity exploration, but direct security evidence is not present yet.",
  },
];

const whatIfCourses: WhatIfCourse[] = [
  {
    id: "ux",
    code: "HCI 301",
    name: "Human-Computer Interaction",
    source: "elective",
    addedSkills: ["User Observation", "Usability Testing", "Prototype Evaluation"],
    impact: "Psychology plus programming could strengthen Human Behavior & Research and Product & Innovation signals.",
    strengthens: ["Human Behavior & Research", "Product & Innovation"],
    project: "Run a usability study on a small student tool and connect observed behavior to memory, motivation, and interface choices.",
  },
  {
    id: "data",
    code: "STAT 252",
    name: "Applied Regression and Data Analysis",
    source: "elective",
    addedSkills: ["Applied Regression", "Dataset Analysis", "Data Storytelling"],
    impact: "Programming plus statistics could strengthen Data & Insights with clearer applied evidence.",
    strengthens: ["Data & Insights", "Business & Strategy"],
    project: "Analyze a public dataset, publish a short methods note, and explain one decision recommendation with charts.",
  },
  {
    id: "econ",
    code: "ECON 299",
    name: "Markets, Data, and Decision Making",
    source: "elective",
    addedSkills: ["Market Data", "Pricing Analysis", "Decision Modeling"],
    impact: "Economics plus statistics could strengthen business, data, and finance-facing pathways.",
    strengthens: ["Business & Strategy", "Data & Insights"],
    project: "Build a market-entry memo using pricing data, customer segments, and one quantitative recommendation.",
  },
];

const nextBestProjects: ProjectSuggestion[] = [
  {
    title: "Systems Debugging Portfolio Note",
    pathway: "Software & Systems",
    evidence: ["CMPUT 201", "Memory Management", "Testing"],
    builds: ["Applied debugging evidence", "Command-line artifact", "Technical writing"],
    outcome: "A short GitHub project with a reproducible bug, tests, and a reflection on the fix.",
  },
  {
    title: "Behavioral UX Observation Study",
    pathway: "Human Behavior & Research",
    evidence: ["PSYCO 104", "Cognition", "Motivation"],
    builds: ["Observation protocol", "Research interpretation", "UX research evidence"],
    outcome: "A concise research brief connecting observed user behavior to psychological processes.",
  },
  {
    title: "Course-to-Insight Data Story",
    pathway: "Data & Insights",
    evidence: ["STAT 151", "CMPUT 291", "Regression"],
    builds: ["Dataset analysis", "SQL evidence", "Data storytelling"],
    outcome: "A small dashboard or written analysis that turns a dataset into an actionable recommendation.",
  },
];

const CareerPlanner = () => {
  const [selectedWhatIfId, setSelectedWhatIfId] = useState(whatIfCourses[0].id);
  const [expandedSemesters, setExpandedSemesters] = useState<Record<string, boolean>>({});
  const [expandedCourseSkills, setExpandedCourseSkills] = useState<Record<string, boolean>>({});
  const [expandedPathways, setExpandedPathways] = useState<Record<string, boolean>>({});
  const [showEmptyTerms, setShowEmptyTerms] = useState(false);
  const [showWorkTerms, setShowWorkTerms] = useState(true);
  const [showCompletedTerms, setShowCompletedTerms] = useState(true);
  const [savedCourseMaps, setSavedCourseMaps] = useState<SavedCourseMapRow[] | null>(null);
  const [studentCourses, setStudentCourses] = useState<StudentCourseRow[] | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileRow | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileForm>(defaultProfileForm);
  const [isEditingProfile, setIsEditingProfile] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<StudentJourneyEditForm | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [savingJourneyId, setSavingJourneyId] = useState<string | null>(null);
  const [addingTemplateCourseKey, setAddingTemplateCourseKey] = useState<string | null>(null);
  const [pendingBulkAddSuggestions, setPendingBulkAddSuggestions] = useState(false);
  const [isBulkAddingSuggestions, setIsBulkAddingSuggestions] = useState(false);
  const [emptyTermAddGroupId, setEmptyTermAddGroupId] = useState<string | null>(null);
  const [emptyTermAddForm, setEmptyTermAddForm] = useState<EmptyTermAddForm>({ course_code: "", course_name: "" });
  const [addingEmptyTermGroupId, setAddingEmptyTermGroupId] = useState<string | null>(null);
  const [pendingDeleteCourse, setPendingDeleteCourse] = useState<StudentJourneyCourse | null>(null);
  const [deletingJourneyId, setDeletingJourneyId] = useState<string | null>(null);
  const selectedWhatIf = whatIfCourses.find((course) => course.id === selectedWhatIfId) ?? whatIfCourses[0];
  const isJourneyDataLoading = savedCourseMaps === null || studentCourses === null;
  const loadedSavedCourseMaps = savedCourseMaps ?? [];
  const loadedStudentCourses = studentCourses ?? [];
  const savedCourseEvidence = isJourneyDataLoading ? [] : savedRowsToCourseEvidence(loadedSavedCourseMaps);
  const hasStudentJourney = !isJourneyDataLoading && loadedStudentCourses.length > 0;
  const studentJourneyGroups = isJourneyDataLoading
    ? []
    : groupStudentCourses(loadedStudentCourses, loadedSavedCourseMaps);
  const studentJourneyEvidence = isJourneyDataLoading
    ? []
    : studentCoursesToEvidence(loadedStudentCourses, loadedSavedCourseMaps);
  const hasSavedCourseEvidence = !isJourneyDataLoading && savedCourseEvidence.length > 0;
  const displayedEvidence = isJourneyDataLoading ? [] : hasStudentJourney ? studentJourneyEvidence : savedCourseEvidence;
  const hasDisplayedCourseEvidence = displayedEvidence.length > 0;
  const displayedPathwaySignals = isJourneyDataLoading
    ? []
    : hasStudentJourney
    ? buildSavedPathwaySignals(studentJourneyEvidence)
    : hasSavedCourseEvidence
      ? buildSavedPathwaySignals(savedCourseEvidence)
      : pathwaySignals;
  const displayedProjects = isJourneyDataLoading
    ? []
    : hasStudentJourney
    ? buildSavedProjectSuggestions(studentJourneyEvidence)
    : hasSavedCourseEvidence
      ? buildSavedProjectSuggestions(savedCourseEvidence)
      : nextBestProjects;
  const programTemplates = getProgramTemplates();
  const qualifyingYearTemplateCourses = studentProfile ? getProgramTemplateCourses(QUALIFYING_YEAR_TEMPLATE_ID) : [];
  const activeDisciplineTemplateCourses =
    studentProfile?.active_template_id && studentProfile.active_template_id !== QUALIFYING_YEAR_TEMPLATE_ID
      ? getProgramTemplateCourses(studentProfile.active_template_id)
      : [];
  const activeTemplateCourses = [...qualifyingYearTemplateCourses, ...activeDisciplineTemplateCourses];
  const profileJourneySkeletonGroups =
    !isJourneyDataLoading && studentProfile
      ? buildProfileJourneySkeletonGroups(
          studentProfile,
          loadedStudentCourses,
          loadedSavedCourseMaps,
          activeTemplateCourses,
        )
      : [];
  const hasProfileJourneySkeleton = profileJourneySkeletonGroups.length > 0;
  const profileSkeletonTermNumbers = new Map<string, number>();
  const profileSkeletonCoopTermNumbers = new Map<string, number>();
  let profileSkeletonTermNumber = 1;
  let profileSkeletonCoopTermNumber = 1;
  const isWorkTermOnlyGroup = (group: StudentJourneyGroup) => {
    if (group.kind === "unscheduled") return false;

    const allCourses = [
      ...group.courses.map((course) => course.row),
      ...(group.suggestedCourses ?? []),
    ];

    return allCourses.length > 0 && allCourses.every(isWorkExperienceCourse);
  };
  const hasWorkExperienceInGroup = (group: StudentJourneyGroup) => {
    const allCourses = [
      ...group.courses.map((course) => course.row),
      ...(group.suggestedCourses ?? []),
    ];

    return allCourses.some(isWorkExperienceCourse);
  };
  profileJourneySkeletonGroups.forEach((group) => {
    if (group.kind === "unscheduled" || !group.academic_year || !group.term) return;

    if (isWorkTermOnlyGroup(group)) {
      profileSkeletonCoopTermNumbers.set(group.id, profileSkeletonCoopTermNumber);
      profileSkeletonCoopTermNumber += 1;
      return;
    }

    profileSkeletonTermNumbers.set(group.id, profileSkeletonTermNumber);
    profileSkeletonTermNumber += 1;
  });
  const activeTemplateSuggestions: TemplateSuggestionWithTerm[] = profileJourneySkeletonGroups.flatMap((group) =>
    (group.suggestedCourses ?? []).map((course) => {
      const termNumber = profileSkeletonTermNumbers.get(group.id);
      const coopTermNumber = profileSkeletonCoopTermNumbers.get(group.id);

      return {
        course,
        academic_year: group.academic_year ?? null,
        term: group.term ?? null,
        termLabel: group.term && coopTermNumber
          ? `${group.term} Co-op Term ${coopTermNumber}`
          : group.term && termNumber
            ? `${group.term} Term ${termNumber}`
            : group.name,
      };
    }),
  );
  const isTemplateSuggestionAccepted = (course: ProgramTemplateCourse) =>
    loadedStudentCourses.some((studentCourse) => coursesMatchByCodeOrName(studentCourse, course));
  const bulkTemplateSuggestionCandidates = (() => {
    const representedKeys = new Set(loadedStudentCourses.map(courseMatchKey).filter(Boolean));
    const candidateKeys = new Set<string>();
    const candidates: TemplateSuggestionWithTerm[] = [];

    activeTemplateSuggestions.forEach((suggestion) => {
      const key = courseMatchKey(suggestion.course);
      if (!suggestion.academic_year || !suggestion.term || !key || representedKeys.has(key) || candidateKeys.has(key)) {
        return;
      }

      candidateKeys.add(key);
      candidates.push(suggestion);
    });

    return candidates;
  })();
  const profileJourneyGroupsWithSuppressedSuggestions = profileJourneySkeletonGroups.map((group) => ({
    ...group,
    suggestedCourses: (group.suggestedCourses ?? []).filter((course) => !isTemplateSuggestionAccepted(course)),
  }));
  const hiddenEmptyTermCount = profileJourneyGroupsWithSuppressedSuggestions.filter(
    (group) => group.kind !== "unscheduled" && group.courses.length === 0 && (group.suggestedCourses ?? []).length === 0,
  ).length;
  const profileJourneyGroupsAfterEmptyFilter = showEmptyTerms
    ? profileJourneyGroupsWithSuppressedSuggestions
    : profileJourneyGroupsWithSuppressedSuggestions.filter(
        (group) => group.kind === "unscheduled" || group.courses.length > 0 || (group.suggestedCourses ?? []).length > 0,
      );
  const hiddenWorkTermCount = profileJourneyGroupsAfterEmptyFilter.filter(isWorkTermOnlyGroup).length;
  const profileJourneyGroupsAfterWorkFilter = showWorkTerms
    ? profileJourneyGroupsAfterEmptyFilter
    : profileJourneyGroupsAfterEmptyFilter.filter((group) => !isWorkTermOnlyGroup(group));
  const completedTermCount = profileJourneyGroupsAfterWorkFilter.filter((group) => group.kind === "past").length;
  const visibleProfileJourneySkeletonGroups = showCompletedTerms
    ? profileJourneyGroupsAfterWorkFilter
    : profileJourneyGroupsAfterWorkFilter.filter((group) => group.kind !== "past");
  const displayedStudentJourneyGroups = hasProfileJourneySkeleton
    ? visibleProfileJourneySkeletonGroups
    : studentJourneyGroups;
  const findTemplateSuggestionForStudentCourse = (course: StudentCourseRow) =>
    activeTemplateSuggestions.find((suggestion) => coursesMatchByCodeOrName(course, suggestion.course));
  const profileTemplateSources = getProgramTemplateSources();
  const profileProgramPathwayOptions = (() => {
    const options = new Map<string, ProfileProgramPathwayOption>();
    const upsertOption = (option: ProfileProgramPathwayOption) => {
      const key = normalizeIdentityPart(option.label);
      const current = options.get(key);
      if (!current || profileProgramPathwayOptionScore(option) > profileProgramPathwayOptionScore(current)) {
        options.set(key, option);
      }
    };

    profileTemplateSources.forEach((source, index) => {
      if (!isDisciplineProgramPathway(source.program, source.variant)) return;

      upsertOption({
        id: source.source_id,
        label: programPathwayLabel(source.program, source.variant),
        program: source.program,
        variant: source.variant,
        calendarYear: source.calendar_year,
        catoid: source.catoid,
        confidence: source.confidence,
        sourceRank: index,
      });
    });

    programTemplates.forEach((template, index) => {
      upsertOption({
        id: template.template_id,
        label: programPathwayLabel(template.program, template.variant),
        program: template.program,
        variant: template.variant,
        templateId: template.template_id,
        calendarYear: template.calendar_year,
        sourceRank: index,
      });
    });

    return Array.from(options.values()).sort((left, right) => left.label.localeCompare(right.label));
  })();
  const selectedProgramPathwayId =
    profileProgramPathwayOptions.find(
      (option) => programPathwayKey(option.program, option.variant) === programPathwayKey(profileForm.program, profileForm.variant),
    )?.id ?? "none";
  const profileTemplateMatch = matchActiveProgramTemplate(profileForm);

  useEffect(() => {
    let active = true;

    const loadSavedMaps = async () => {
      let userId: string;
      try {
        userId = await getActiveUserId();
      } catch (error) {
        console.error("[CareerPlanner] Could not start a session:", error);
        if (active) {
          setIsEditingProfile(true);
          setProfileError("Could not start a session, so nothing can be saved right now.");
        }
        return;
      }

      try {
        const rows = await loadRecentMaps(userId, 50);
        if (active) {
          setSavedCourseMaps(dedupeSavedCourseMaps(rows as SavedCourseMapRow[]));
        }
      } catch (error) {
        // Keep the mock planner fallback if saved maps cannot be loaded in demo mode.
        console.error("[CareerPlanner] Could not load saved Course Mapper results:", error);
        if (active) {
          setSavedCourseMaps([]);
        }
      }

      try {
        const rows = await loadStudentCourses(userId);
        if (active) {
          setStudentCourses(rows);
        }
      } catch (error) {
        // Keep existing saved-map/mock fallback if student journey rows cannot load.
        console.error("[CareerPlanner] Could not load student_courses:", error);
        if (active) {
          setStudentCourses([]);
        }
      }

      try {
        const profile = await loadStudentProfile(userId);
        if (active) {
          setStudentProfile(profile);
          setProfileForm(profile ? profileRowToForm(profile) : defaultProfileForm());
          setIsEditingProfile(!profile);
          setProfileError(null);
        }
      } catch (error) {
        // Keep the rest of Career Planner usable if profile setup cannot load.
        console.error("[CareerPlanner] Could not load student profile:", error);
        if (active) {
          setStudentProfile(null);
          setProfileForm(defaultProfileForm());
          setIsEditingProfile(true);
          setProfileError("Could not load your profile setup.");
        }
      }
    };

    loadSavedMaps();

    return () => {
      active = false;
    };
  }, []);

  const refreshStudentCourses = async () => {
    const rows = await loadStudentCourses(await getActiveUserId());
    setStudentCourses(rows);
  };

  const toggleSemester = (semesterId: string | number) => {
    const key = String(semesterId);
    setExpandedSemesters((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const toggleCourseSkills = (courseCode: string) => {
    setExpandedCourseSkills((current) => ({
      ...current,
      [courseCode]: !current[courseCode],
    }));
  };

  const togglePathwayDetails = (cluster: string) => {
    setExpandedPathways((current) => ({
      ...current,
      [cluster]: !current[cluster],
    }));
  };

  const startEditingCourse = (course: StudentJourneyCourse) => {
    setEditingCourseId(course.row.id);
    setEditForm(editFormFromStudentCourse(course.row));
    setEditError(null);
  };

  const startEditingTerm = (groupId: string) => {
    cancelEditingCourse();
    setEditingTermId(groupId);
  };

  const stopEditingTerm = () => {
    cancelEditingCourse();
    setEditingTermId(null);
  };

  const cancelEditingCourse = () => {
    setEditingCourseId(null);
    setEditForm(null);
    setEditError(null);
  };

  const saveJourneyEdit = async (course: StudentJourneyCourse) => {
    if (!editForm || editForm.course_status === "none") {
      setEditError("Choose a course status before saving.");
      return;
    }

    const payload: StudentCourseJourneyUpdateInput = {
      course_status: editForm.course_status,
      academic_year: editForm.academic_year.trim() || null,
      term: editForm.term === "none" ? null : editForm.term,
      course_source: editForm.course_source === "none" ? null : editForm.course_source,
    };

    setSavingJourneyId(course.row.id);
    setEditError(null);
    try {
      await updateStudentCourseJourney(await getActiveUserId(), course.row.id, payload);
      await refreshStudentCourses();
      cancelEditingCourse();
      toast({ title: "Journey course updated" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update this journey course.";
      console.error("[CareerPlanner] student_courses update failed:", error);
      toast({ title: "Could not update journey course", description: message, variant: "destructive" });
    } finally {
      setSavingJourneyId(null);
    }
  };

  const removeJourneyCourse = async () => {
    if (!pendingDeleteCourse) return;

    setDeletingJourneyId(pendingDeleteCourse.row.id);
    try {
      await deleteStudentCourse(await getActiveUserId(), pendingDeleteCourse.row.id);
      await refreshStudentCourses();
      if (editingCourseId === pendingDeleteCourse.row.id) {
        cancelEditingCourse();
      }
      setPendingDeleteCourse(null);
      toast({ title: "Removed from journey" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not remove this course from your journey.";
      console.error("[CareerPlanner] student_courses delete failed:", error);
      toast({ title: "Could not remove journey course", description: message, variant: "destructive" });
    } finally {
      setDeletingJourneyId(null);
    }
  };

  const addTemplateCourseToJourney = async (course: ProgramTemplateCourse, group: StudentJourneyGroup) => {
    if (!group.academic_year || !group.term) {
      toast({
        title: "Could not add template suggestion",
        description: "This template suggestion is missing a term in the profile timeline.",
        variant: "destructive",
      });
      return;
    }

    const existing = loadedStudentCourses.find((studentCourse) => coursesMatchByCodeOrName(studentCourse, course));
    if (existing) {
      toast({
        title: "Already in your journey",
        description: `${course.course_code} already exists as a student-owned journey course.`,
      });
      return;
    }

    const addKey = `${group.id}-${course.course_code}-${course.requirement_type}`;
    setAddingTemplateCourseKey(addKey);
    try {
      await upsertStudentCourse(await getActiveUserId(), {
        university: studentProfile?.university ?? "University of Alberta",
        program: studentProfile?.program ?? studentProfile?.discipline ?? "Computer Engineering",
        course_code: course.course_code,
        course_name: course.course_name,
        academic_year: group.academic_year,
        term: group.term,
        course_status: "Planned",
        course_source: "Added by student",
        selected_from_catalogue: false,
      });
      await refreshStudentCourses();
      toast({ title: "Added to your journey", description: `${course.course_code} is now student-owned and editable.` });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not add this template suggestion.";
      console.error("[CareerPlanner] template suggestion add failed:", error);
      toast({ title: "Could not add template suggestion", description: message, variant: "destructive" });
    } finally {
      setAddingTemplateCourseKey(null);
    }
  };

  const addAllTemplateSuggestionsToJourney = async () => {
    setIsBulkAddingSuggestions(true);
    let addedCount = 0;
    const skippedCount = Math.max(activeTemplateSuggestions.length - bulkTemplateSuggestionCandidates.length, 0);
    const errors: string[] = [];

    try {
      for (let index = 0; index < bulkTemplateSuggestionCandidates.length; index += TEMPLATE_SUGGESTION_BATCH_SIZE) {
        const batch = bulkTemplateSuggestionCandidates.slice(index, index + TEMPLATE_SUGGESTION_BATCH_SIZE);
        const userId = await getActiveUserId();
        const results = await Promise.allSettled(
          batch.map((suggestion) =>
            upsertStudentCourse(userId, {
              university: studentProfile?.university ?? "University of Alberta",
              program: studentProfile?.program ?? studentProfile?.discipline ?? null,
              course_code: suggestion.course.course_code,
              course_name: suggestion.course.course_name,
              academic_year: suggestion.academic_year,
              term: suggestion.term,
              course_status: "Planned",
              course_source: "Added by student",
              selected_from_catalogue: false,
            }),
          ),
        );

        results.forEach((result) => {
          if (result.status === "fulfilled") {
            addedCount += 1;
          } else {
            errors.push(result.reason instanceof Error ? result.reason.message : String(result.reason));
          }
        });
      }

      await refreshStudentCourses();
      setPendingBulkAddSuggestions(false);

      const failedCount = errors.length;
      const resultMessage = `Added ${addedCount} suggestion${addedCount === 1 ? "" : "s"}; skipped ${skippedCount} already in your journey; failed ${failedCount}.`;
      if (errors.length > 0) {
        toast({
          title: "Some suggestions could not be added",
          description: `${resultMessage} ${errors[0]}`,
          variant: "destructive",
        });
      } else {
        toast({ title: "Template suggestions added", description: resultMessage });
      }
    } finally {
      setIsBulkAddingSuggestions(false);
    }
  };

  const startAddingEmptyTermCourse = (group: StudentJourneyGroup) => {
    setEmptyTermAddGroupId(group.id);
    setEmptyTermAddForm({ course_code: "", course_name: "" });
  };

  const cancelAddingEmptyTermCourse = () => {
    setEmptyTermAddGroupId(null);
    setEmptyTermAddForm({ course_code: "", course_name: "" });
  };

  const addCourseToEmptyTerm = async (group: StudentJourneyGroup) => {
    const courseCode = emptyTermAddForm.course_code.trim();
    if (!courseCode) {
      toast({
        title: "Course code required",
        description: "Add a course code before saving this course to your journey.",
        variant: "destructive",
      });
      return;
    }

    if (!group.academic_year || !group.term) {
      toast({
        title: "Could not add course",
        description: "This term is missing profile timeline details.",
        variant: "destructive",
      });
      return;
    }

    setAddingEmptyTermGroupId(group.id);
    try {
      await upsertStudentCourse(await getActiveUserId(), {
        university: studentProfile?.university ?? "University of Alberta",
        program: studentProfile?.program ?? studentProfile?.discipline ?? null,
        course_code: courseCode,
        course_name: emptyTermAddForm.course_name.trim() || null,
        academic_year: group.academic_year,
        term: group.term,
        course_status: "Planned",
        course_source: "Added by student",
        selected_from_catalogue: false,
      });
      await refreshStudentCourses();
      cancelAddingEmptyTermCourse();
      toast({ title: "Added to your journey", description: `${courseCode} was added to ${group.name}.` });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not add this course.";
      console.error("[CareerPlanner] empty term course add failed:", error);
      toast({ title: "Could not add course", description: message, variant: "destructive" });
    } finally {
      setAddingEmptyTermGroupId(null);
    }
  };

  const saveStudentProfile = async () => {
    setIsSavingProfile(true);
    setProfileError(null);

    const yearOfStudy = profileForm.year_of_study ?? "First Year";
    const engineeringStage = deriveEngineeringStageFromYearOfStudy(yearOfStudy);
    const {
      active_template_id: _activeTemplateId,
      program: formProgram,
      variant: formVariant,
      ...profileFormBase
    } = profileForm;
    const payload: StudentProfileUpsertInput = {
      ...profileFormBase,
      year_of_study: yearOfStudy,
      engineering_stage: engineeringStage,
      discipline: profileForm.discipline?.trim() || null,
      program: engineeringStage === "First Year" ? null : formProgram,
      variant: engineeringStage === "First Year" ? null : formVariant,
      ...(engineeringStage === "First Year" ? { active_template_id: null } : {}),
    };

    try {
      await upsertStudentProfile(await getActiveUserId(), payload);
      const profile = await loadStudentProfile(await getActiveUserId());
      setStudentProfile(profile);
      setProfileForm(profile ? profileRowToForm(profile) : defaultProfileForm());
      setIsEditingProfile(!profile);
      toast({ title: "Student profile saved" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save your student profile.";
      console.error("[CareerPlanner] student profile save failed:", error);
      setProfileError(message);
      toast({ title: "Could not save student profile", description: message, variant: "destructive" });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const cancelStudentProfileEdit = () => {
    if (!studentProfile) {
      setIsEditingProfile(true);
      return;
    }

    setProfileForm(profileRowToForm(studentProfile));
    setProfileError(null);
    setIsEditingProfile(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Veridian Path</h1>
          </div>
          <nav className="flex flex-wrap items-center gap-2 md:gap-4">
            <Link to="/">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/planner">
              <Button variant="ghost">Career Planner</Button>
            </Link>
            <Link to="/chat">
              <Button variant="ghost">AI Advisor</Button>
            </Link>
            <Link to="/resume">
              <Button variant="ghost">Resume Builder</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Compass className="w-7 h-7 text-primary" />
              <h2 className="text-3xl font-bold text-foreground">Course Journey Intelligence</h2>
            </div>
            <p className="text-muted-foreground max-w-3xl">
              {isJourneyDataLoading
                ? "Loading your profile and course journey context."
                : hasStudentJourney
                ? "See how courses you explicitly added to your journey connect to saved course evidence, cautious pathway signals, missing skills, and applied project opportunities."
                : hasSavedCourseEvidence
                ? "See how saved course evidence from Course Mapper supports exploration toward cautious pathway signals, missing skills, and applied project opportunities."
                : "See how completed, current, and planned courses combine into cautious pathway signals, missing skills, and applied project opportunities."}
            </p>
          </div>
          <Link to="/course-mapper">
            <Button variant="outline">
              Map a single course <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </section>

        <section>
          <Card className="p-5 shadow-[var(--shadow-card)]">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-semibold text-foreground">
                    {studentProfile ? "Student Profile" : "Profile Setup"}
                  </h3>
                </div>
                <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                  Your editable planning journey starts from this profile.
                </p>
              </div>
              {studentProfile && !isEditingProfile && (
                <Button type="button" variant="outline" size="sm" onClick={() => setIsEditingProfile(true)}>
                  <Pencil className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
              )}
            </div>

            {isEditingProfile ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor="profile-university" className="text-xs font-medium text-foreground">
                      University
                    </label>
                    <Input
                      id="profile-university"
                      value={profileForm.university}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, university: event.target.value }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-faculty" className="text-xs font-medium text-foreground">
                      Faculty
                    </label>
                    <Input
                      id="profile-faculty"
                      value={profileForm.faculty}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, faculty: event.target.value }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-year-of-study" className="text-xs font-medium text-foreground">
                      Year of study
                    </label>
                    <Select
                      value={profileForm.year_of_study ?? "First Year"}
                      onValueChange={(value) =>
                        setProfileForm((current) => ({
                          ...current,
                          year_of_study: value as StudentProfileYearOfStudy,
                          engineering_stage: deriveEngineeringStageFromYearOfStudy(value as StudentProfileYearOfStudy),
                          program: value === "First Year" ? null : current.program,
                          variant: value === "First Year" ? null : current.variant,
                          active_template_id: value === "First Year" ? null : current.active_template_id,
                        }))
                      }
                    >
                      <SelectTrigger id="profile-year-of-study" className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDENT_PROFILE_YEARS_OF_STUDY.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {deriveEngineeringStageFromYearOfStudy(profileForm.year_of_study ?? "First Year") === "First Year" ? (
                    <div className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
                      No discipline selected yet.
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="profile-program-pathway" className="text-xs font-medium text-foreground">
                        Program / Pathway *
                      </label>
                      <Select
                        value={selectedProgramPathwayId}
                        onValueChange={(value) => {
                          const option = profileProgramPathwayOptions.find((item) => item.id === value);
                          setProfileForm((current) => ({
                            ...current,
                            program: option?.program ?? null,
                            variant: option?.variant ?? null,
                            active_template_id: option?.templateId ?? null,
                          }));
                        }}
                      >
                        <SelectTrigger id="profile-program-pathway" className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Choose a program / pathway</SelectItem>
                          {profileProgramPathwayOptions.map((option) => (
                            <SelectItem key={option.id} value={option.id}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div>
                    <label htmlFor="profile-start-year" className="text-xs font-medium text-foreground">
                      Start academic year
                    </label>
                    <Input
                      id="profile-start-year"
                      value={profileForm.start_academic_year}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, start_academic_year: event.target.value }))
                      }
                      placeholder="e.g. 2026-2027"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-start-term" className="text-xs font-medium text-foreground">
                      Start term
                    </label>
                    <Select
                      value={profileForm.start_term}
                      onValueChange={(value) =>
                        setProfileForm((current) => ({ ...current, start_term: value as StudentCourseTerm }))
                      }
                    >
                      <SelectTrigger id="profile-start-term" className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDENT_COURSE_TERMS.map((term) => (
                          <SelectItem key={term} value={term}>
                            {term}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label htmlFor="profile-current-year" className="text-xs font-medium text-foreground">
                      Current academic year
                    </label>
                    <Input
                      id="profile-current-year"
                      value={profileForm.current_academic_year}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, current_academic_year: event.target.value }))
                      }
                      placeholder="e.g. 2026-2027"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-current-term" className="text-xs font-medium text-foreground">
                      Current term
                    </label>
                    <Select
                      value={profileForm.current_term}
                      onValueChange={(value) =>
                        setProfileForm((current) => ({ ...current, current_term: value as StudentCourseTerm }))
                      }
                    >
                      <SelectTrigger id="profile-current-term" className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDENT_COURSE_TERMS.map((term) => (
                          <SelectItem key={term} value={term}>
                            {term}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
                  {profileTemplateMatch.status === "matched" ? (
                    <p>
                      Active template preview: <span className="font-medium text-foreground">{profileTemplateMatch.active_template_id}</span>
                    </p>
                  ) : (
                    <p>Template pending verification or not matched yet.</p>
                  )}
                </div>

                {profileError && <p className="text-sm text-destructive">{profileError}</p>}

                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={saveStudentProfile} disabled={isSavingProfile}>
                    {isSavingProfile ? "Saving..." : "Save profile"}
                  </Button>
                  {studentProfile && (
                    <Button type="button" variant="outline" onClick={cancelStudentProfileEdit} disabled={isSavingProfile}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            ) : studentProfile ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                  {(() => {
                    const profileYear = yearOfStudyFromProfile(studentProfile);
                    const profileStage = deriveEngineeringStageFromYearOfStudy(profileYear);
                    const profileProgramPathway = programPathwayLabel(studentProfile.program, studentProfile.variant);
                    const summaryItems = [
                      ["University", studentProfile.university],
                      ["Faculty", studentProfile.faculty],
                      ["Year of study", profileYear],
                      profileStage === "First Year"
                        ? ["Discipline", "No discipline selected yet"]
                        : ["Program / Pathway", profileProgramPathway || "Not selected"],
                      ["Start", `${studentProfile.start_term} ${studentProfile.start_academic_year}`],
                      ["Current", `${studentProfile.current_term} ${studentProfile.current_academic_year}`],
                    ];

                    return summaryItems.map(([label, value]) => (
                      <div key={label} className="rounded-md border border-border bg-background p-3">
                        <p className="text-xs font-medium text-muted-foreground">{label}</p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
                      </div>
                    ));
                  })()}
                </div>
                {!studentProfile.active_template_id && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">Template pending verification or not matched yet</Badge>
                  </div>
                )}
              </div>
            ) : null}
          </Card>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">My Course Journey</h3>
          </div>
          {isJourneyDataLoading ? (
            <Card className="p-5 shadow-[var(--shadow-card)]">
              <p className="text-sm text-muted-foreground">Loading your course journey...</p>
            </Card>
          ) : hasProfileJourneySkeleton || hasStudentJourney ? (
            <div className="space-y-4">
              {hasProfileJourneySkeleton && <p className="text-sm text-muted-foreground">Your editable planning journey</p>}
              {hasProfileJourneySkeleton && (hiddenEmptyTermCount > 0 || hiddenWorkTermCount > 0 || completedTermCount > 0 || activeTemplateSuggestions.length > 0) && (
                <div className="flex flex-wrap items-center gap-3">
                  {hiddenEmptyTermCount > 0 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowEmptyTerms((current) => !current)}>
                      {showEmptyTerms ? "Hide empty terms" : `Show empty terms (${hiddenEmptyTermCount})`}
                    </Button>
                  )}
                  {hiddenWorkTermCount > 0 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowWorkTerms((current) => !current)}>
                      {showWorkTerms ? `Hide work terms (${hiddenWorkTermCount})` : `Show work terms (${hiddenWorkTermCount})`}
                    </Button>
                  )}
                  {completedTermCount > 0 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowCompletedTerms((current) => !current)}>
                      {showCompletedTerms ? `Hide completed terms (${completedTermCount})` : `Show completed terms (${completedTermCount})`}
                    </Button>
                  )}
                  {activeTemplateSuggestions.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPendingBulkAddSuggestions(true)}
                      disabled={bulkTemplateSuggestionCandidates.length === 0 || isBulkAddingSuggestions}
                    >
                      {isBulkAddingSuggestions ? "Adding suggestions..." : "Add all suggestions to my journey"}
                    </Button>
                  )}
                  {hiddenEmptyTermCount > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Empty terms are hidden by default, but you can reveal them to add a course to any term in your profile window.
                    </p>
                  )}
                </div>
              )}
              <div className="space-y-5">
                {displayedStudentJourneyGroups.map((group, idx) => {
                  const isExpanded = Boolean(expandedSemesters[group.id]);
                  const hiddenCourseCount = Math.max(group.courses.length - DEFAULT_VISIBLE_COURSES, 0);
                  const visibleCourses = isExpanded
                    ? group.courses
                    : group.courses.slice(0, DEFAULT_VISIBLE_COURSES);
                  const suggestedCourses = group.suggestedCourses ?? [];
                  const hasExplicitCourses = group.courses.length > 0;
                  const hasSuggestedCourses = suggestedCourses.length > 0;
                  const termNumber = profileSkeletonTermNumbers.get(group.id);
                  const coopTermNumber = profileSkeletonCoopTermNumbers.get(group.id);
                  const isGroupWorkTermOnly = isWorkTermOnlyGroup(group);
                  const hasMixedWorkExperience = !isGroupWorkTermOnly && hasWorkExperienceInGroup(group);
                  const isTermEditing = editingTermId === group.id;
                  const displayGroupName =
                    hasProfileJourneySkeleton && group.kind !== "unscheduled" && group.term && coopTermNumber
                      ? `${group.term} Co-op Term ${coopTermNumber}`
                      : hasProfileJourneySkeleton && group.kind !== "unscheduled" && group.term && termNumber
                      ? `${group.term} Term ${termNumber}`
                      : group.name;
                  const termState = termStateFromGroupKind(group.kind);

                  return (
                    <div key={group.id} className="relative pl-10">
                      {idx !== displayedStudentJourneyGroups.length - 1 && <div className="absolute left-4 top-10 h-full w-px bg-border" />}
                      <div className={`absolute left-0 top-1 rounded-full p-2 ${timelineBubbleClass(group.kind)}`}>
                        {group.kind === "past" ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : group.kind === "current" ? (
                          <MapPin className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </div>
                      <Card className="p-5 shadow-[var(--shadow-card)]">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-foreground">{displayGroupName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {group.note || `${group.courses.length} explicitly added course${group.courses.length === 1 ? "" : "s"}`}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1.5 sm:justify-end">
                            {hasProfileJourneySkeleton && group.kind !== "unscheduled" && (
                              <>
                                {group.academic_year && <Badge variant="outline">{group.academic_year}</Badge>}
                                <Badge variant={termStateBadgeVariant(group.kind)}>{termState}</Badge>
                                {hasMixedWorkExperience && <Badge variant="outline">Co-op work included</Badge>}
                              </>
                            )}
                            {hasExplicitCourses && (
                              isTermEditing ? (
                                <Button type="button" variant="outline" size="sm" onClick={stopEditingTerm}>
                                  Done
                                </Button>
                              ) : (
                                <Button type="button" variant="outline" size="sm" onClick={() => startEditingTerm(group.id)}>
                                  Edit / remove courses
                                </Button>
                              )
                            )}
                          </div>
                        </div>
                        {(hasExplicitCourses || hasSuggestedCourses) ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                          {visibleCourses.map((course) => {
                            const courseKey = `student-${course.row.id}`;
                            const visibleSkills = course.evidence.slice(0, DEFAULT_VISIBLE_SKILLS);
                            const hiddenSkillCount = Math.max(course.evidence.length - DEFAULT_VISIBLE_SKILLS, 0);
                            const isEditing = editingCourseId === course.row.id;
                            const currentEditForm = isEditing ? editForm : null;
                            const templateSuggestionMatch = findTemplateSuggestionForStudentCourse(course.row);
                            const hasSameTermTemplateSuggestion = Boolean(
                              templateSuggestionMatch &&
                                templateSuggestionMatch.academic_year === course.row.academic_year &&
                                templateSuggestionMatch.term === course.row.term,
                            );

                            return (
                              <div key={course.row.id} className="rounded-md border border-border bg-background p-3">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-2">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">{course.row.course_code}</p>
                                    <p className="text-sm text-muted-foreground leading-snug">{course.row.course_name || "Untitled course"}</p>
                                  </div>
                                  <div className="flex flex-col gap-2 sm:items-end">
                                    <div className="flex flex-wrap gap-1.5 sm:justify-end">
                                      <Badge variant={templateSuggestionMatch ? "secondary" : "outline"} className="w-fit">
                                        {templateSuggestionMatch ? "Core" : "Complementary"}
                                      </Badge>
                                    </div>
                                    {isTermEditing && (
                                      <div className="flex flex-wrap gap-1.5 sm:justify-end">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => (isEditing ? cancelEditingCourse() : startEditingCourse(course))}
                                          disabled={savingJourneyId === course.row.id || deletingJourneyId === course.row.id}
                                        >
                                          <Pencil className="mr-1.5 h-3.5 w-3.5" />
                                          {isEditing ? "Cancel" : "Edit"}
                                        </Button>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          className="text-destructive hover:text-destructive"
                                          onClick={() => setPendingDeleteCourse(course)}
                                          disabled={savingJourneyId === course.row.id || deletingJourneyId === course.row.id}
                                        >
                                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                                          Remove
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {templateSuggestionMatch && !hasSameTermTemplateSuggestion && (
                                  <div className="mb-3 rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
                                    {`This course appears in your active template in ${templateSuggestionMatch.termLabel}. Review your term placement if needed.`}
                                  </div>
                                )}
                                {currentEditForm && (
                                  <div className="mb-3 rounded-md border border-border bg-muted/30 p-3">
                                    <div className="mb-3">
                                      <p className="text-sm font-medium text-foreground">Edit journey details</p>
                                      <p className="text-xs text-muted-foreground">
                                        Course code and name stay read-only for this version.
                                      </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                      <div>
                                        <label htmlFor={`status-${course.row.id}`} className="text-xs font-medium text-foreground">
                                          Status *
                                        </label>
                                        <Select
                                          value={currentEditForm.course_status}
                                          onValueChange={(value) =>
                                            setEditForm((current) =>
                                              current
                                                ? { ...current, course_status: value as StudentJourneyEditForm["course_status"] }
                                                : current,
                                            )
                                          }
                                        >
                                          <SelectTrigger id={`status-${course.row.id}`} className="mt-1">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="none">Choose a status</SelectItem>
                                            {STUDENT_COURSE_STATUSES.map((status) => (
                                              <SelectItem key={status} value={status}>
                                                {status}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        {editError && <p className="mt-1 text-xs text-destructive">{editError}</p>}
                                      </div>
                                      <div>
                                        <label htmlFor={`year-${course.row.id}`} className="text-xs font-medium text-foreground">
                                          Academic year
                                        </label>
                                        <Input
                                          id={`year-${course.row.id}`}
                                          value={currentEditForm.academic_year}
                                          onChange={(event) =>
                                            setEditForm((current) =>
                                              current ? { ...current, academic_year: event.target.value } : current,
                                            )
                                          }
                                          placeholder="e.g. 2025-2026"
                                          className="mt-1"
                                        />
                                      </div>
                                      <div>
                                        <label htmlFor={`term-${course.row.id}`} className="text-xs font-medium text-foreground">
                                          Term
                                        </label>
                                        <Select
                                          value={currentEditForm.term}
                                          onValueChange={(value) =>
                                            setEditForm((current) =>
                                              current ? { ...current, term: value as StudentJourneyEditForm["term"] } : current,
                                            )
                                          }
                                        >
                                          <SelectTrigger id={`term-${course.row.id}`} className="mt-1">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="none">No term</SelectItem>
                                            {STUDENT_COURSE_TERMS.map((term) => (
                                              <SelectItem key={term} value={term}>
                                                {term}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div>
                                        <label htmlFor={`source-${course.row.id}`} className="text-xs font-medium text-foreground">
                                          Course source
                                        </label>
                                        <Select
                                          value={currentEditForm.course_source}
                                          onValueChange={(value) =>
                                            setEditForm((current) =>
                                              current
                                                ? { ...current, course_source: value as StudentJourneyEditForm["course_source"] }
                                                : current,
                                            )
                                          }
                                        >
                                          <SelectTrigger id={`source-${course.row.id}`} className="mt-1">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="none">No source</SelectItem>
                                            {STUDENT_COURSE_SOURCES.map((source) => (
                                              <SelectItem key={source} value={source}>
                                                {source}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => saveJourneyEdit(course)}
                                        disabled={savingJourneyId === course.row.id}
                                      >
                                        {savingJourneyId === course.row.id ? "Saving..." : "Save changes"}
                                      </Button>
                                      <Button type="button" variant="outline" size="sm" onClick={cancelEditingCourse}>
                                        Cancel
                                      </Button>
                                    </div>
                                  </div>
                                )}
                                {course.evidence.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {(expandedCourseSkills[courseKey] ? course.evidence : visibleSkills).map((skill) => (
                                      <Badge key={skill} variant="outline" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                    {hiddenSkillCount > 0 && !expandedCourseSkills[courseKey] && (
                                      <button
                                        type="button"
                                        onClick={() => toggleCourseSkills(courseKey)}
                                        className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                      >
                                        +{hiddenSkillCount} more
                                      </button>
                                    )}
                                    {hiddenSkillCount > 0 && expandedCourseSkills[courseKey] && (
                                      <button
                                        type="button"
                                        onClick={() => toggleCourseSkills(courseKey)}
                                        className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                      >
                                        Show fewer
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          {suggestedCourses.map((course) => {
                            const templateCourseKey = `template-${group.id}-${course.course_code}-${course.requirement_type}`;
                            const matchingStudentCourse = loadedStudentCourses.find((studentCourse) =>
                              coursesMatchByCodeOrName(studentCourse, course),
                            );
                            const savedMapMatch = findSavedMapForTemplateCourse(course, loadedSavedCourseMaps);
                            const templateEvidence = savedMapMatch ? uniqueItems(savedMapMatch.skills || []) : [];
                            const visibleTemplateSkills = expandedCourseSkills[templateCourseKey]
                              ? templateEvidence
                              : templateEvidence.slice(0, DEFAULT_VISIBLE_SKILLS);
                            const hiddenTemplateSkillCount = Math.max(templateEvidence.length - DEFAULT_VISIBLE_SKILLS, 0);
                            const addKey = `${group.id}-${course.course_code}-${course.requirement_type}`;
                            const isAddingTemplateCourse = addingTemplateCourseKey === addKey;

                            return (
                              <div
                                key={`${group.id}-template-${course.course_code}-${course.requirement_type}`}
                                className="rounded-md border border-dashed border-border bg-muted/20 p-3"
                              >
                                <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">{course.course_code}</p>
                                    <p className="text-sm text-muted-foreground leading-snug">
                                      {course.course_name || "Course name pending verification"}
                                    </p>
                                  </div>
                                  <div className="flex flex-col gap-2 sm:items-end">
                                    <Badge variant="secondary" className="w-fit">
                                      Suggested from template
                                    </Badge>
                                    {matchingStudentCourse ? (
                                      <Badge variant="outline" className="w-fit">
                                        Already in your journey
                                      </Badge>
                                    ) : (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => addTemplateCourseToJourney(course, group)}
                                        disabled={isAddingTemplateCourse}
                                      >
                                        {isAddingTemplateCourse ? "Adding..." : "Add to my journey"}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                                {templateEvidence.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {visibleTemplateSkills.map((skill) => (
                                      <Badge key={skill} variant="outline" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                    {hiddenTemplateSkillCount > 0 && !expandedCourseSkills[templateCourseKey] && (
                                      <button
                                        type="button"
                                        onClick={() => toggleCourseSkills(templateCourseKey)}
                                        className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                      >
                                        +{hiddenTemplateSkillCount} more
                                      </button>
                                    )}
                                    {hiddenTemplateSkillCount > 0 && expandedCourseSkills[templateCourseKey] && (
                                      <button
                                        type="button"
                                        onClick={() => toggleCourseSkills(templateCourseKey)}
                                        className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                      >
                                        Show fewer
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        ) : (
                          <div className="rounded-md border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                            <p>No courses added yet for this term.</p>
                            {emptyTermAddGroupId === group.id ? (
                              <div className="mt-3 rounded-md border border-border bg-background p-3">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  <div>
                                    <label htmlFor={`empty-code-${group.id}`} className="text-xs font-medium text-foreground">
                                      Course code *
                                    </label>
                                    <Input
                                      id={`empty-code-${group.id}`}
                                      value={emptyTermAddForm.course_code}
                                      onChange={(event) =>
                                        setEmptyTermAddForm((current) => ({ ...current, course_code: event.target.value }))
                                      }
                                      placeholder="e.g. ECE 202"
                                      className="mt-1"
                                    />
                                  </div>
                                  <div>
                                    <label htmlFor={`empty-name-${group.id}`} className="text-xs font-medium text-foreground">
                                      Course name
                                    </label>
                                    <Input
                                      id={`empty-name-${group.id}`}
                                      value={emptyTermAddForm.course_name}
                                      onChange={(event) =>
                                        setEmptyTermAddForm((current) => ({ ...current, course_name: event.target.value }))
                                      }
                                      placeholder="Optional"
                                      className="mt-1"
                                    />
                                  </div>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => addCourseToEmptyTerm(group)}
                                    disabled={addingEmptyTermGroupId === group.id}
                                  >
                                    {addingEmptyTermGroupId === group.id ? "Adding..." : "Add course"}
                                  </Button>
                                  <Button type="button" variant="outline" size="sm" onClick={cancelAddingEmptyTermCourse}>
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => startAddingEmptyTermCourse(group)}>
                                Add course to this term
                              </Button>
                            )}
                          </div>
                        )}
                        {hiddenCourseCount > 0 && (
                          <div className="mt-4 flex justify-center sm:justify-start">
                            <Button variant="outline" size="sm" onClick={() => toggleSemester(group.id)}>
                              {isExpanded ? "Collapse" : `View all courses (+${hiddenCourseCount})`}
                            </Button>
                          </div>
                        )}
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : hasSavedCourseEvidence ? (
            <div className="space-y-4">
              <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">Demo mode:</span> saved course maps are used as course evidence. Semester and completion status will connect to real student records later. This is not a confirmed transcript.
                </p>
              </div>
              <Card className="p-5 shadow-[var(--shadow-card)]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-foreground">Saved from Course Mapper</h4>
                    <p className="text-sm text-muted-foreground">
                      Saved course evidence from single-course maps. These are not completed, current, or planned transcript courses.
                    </p>
                  </div>
                  <Badge variant="outline">not a confirmed transcript</Badge>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {savedCourseEvidence.map((course) => {
                    const courseKey = `saved-${course.id}`;
                    const visibleSkills = course.evidence.slice(0, DEFAULT_VISIBLE_SKILLS);
                    const hiddenSkillCount = Math.max(course.evidence.length - DEFAULT_VISIBLE_SKILLS, 0);

                    return (
                      <div key={course.id} className="rounded-md border border-border bg-background p-3">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-foreground">{course.code}</p>
                            <p className="text-sm text-muted-foreground leading-snug">{course.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Saved {new Date(course.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="outline" className="w-fit">
                            Saved course map
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(expandedCourseSkills[courseKey] ? course.evidence : visibleSkills).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {hiddenSkillCount > 0 && !expandedCourseSkills[courseKey] && (
                            <button
                              type="button"
                              onClick={() => toggleCourseSkills(courseKey)}
                              className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                            >
                              +{hiddenSkillCount} more
                            </button>
                          )}
                          {hiddenSkillCount > 0 && expandedCourseSkills[courseKey] && (
                            <button
                              type="button"
                              onClick={() => toggleCourseSkills(courseKey)}
                              className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                            >
                              Show fewer
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground md:grid-cols-3">
                <p><span className="font-medium text-foreground">Required</span> = part of program plan</p>
                <p><span className="font-medium text-foreground">Elective</span> = selected course option</p>
                <p><span className="font-medium text-foreground">Added by student</span> = manually added for exploration</p>
              </div>
              <div className="space-y-5">
                {courseJourney.map((semester, idx) => {
                  const isExpanded = Boolean(expandedSemesters[semester.id]);
                  const hiddenCourseCount = Math.max(semester.courses.length - DEFAULT_VISIBLE_COURSES, 0);
                  const visibleCourses = isExpanded
                    ? semester.courses
                    : semester.courses.slice(0, DEFAULT_VISIBLE_COURSES);

                  return (
                    <div key={semester.id} className="relative pl-10">
                      {idx !== courseJourney.length - 1 && <div className="absolute left-4 top-10 h-full w-px bg-border" />}
                      <div className={`absolute left-0 top-1 rounded-full p-2 ${statusStyle[semester.status]}`}>
                        {semester.status === "completed" ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      </div>
                      <Card className="p-5 shadow-[var(--shadow-card)]">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-foreground">{semester.name}</h4>
                            <p className="text-sm text-muted-foreground capitalize">
                              {semester.status} courses · {semester.courses.length} total
                            </p>
                          </div>
                          <Badge variant={semester.status === "completed" ? "default" : semester.status === "current" ? "secondary" : "outline"}>
                            {semester.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                          {visibleCourses.map((course) => {
                            const visibleSkills = course.evidence.slice(0, DEFAULT_VISIBLE_SKILLS);
                            const hiddenSkillCount = Math.max(course.evidence.length - DEFAULT_VISIBLE_SKILLS, 0);

                            return (
                              <div key={course.code} className="rounded-md border border-border bg-background p-3">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-2">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">{course.code}</p>
                                    <p className="text-sm text-muted-foreground leading-snug">{course.name}</p>
                                  </div>
                                  <Badge variant={sourceVariant[course.source]} className="w-fit">
                                    {sourceLabel[course.source]}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {(expandedCourseSkills[course.code] ? course.evidence : visibleSkills).map((skill) => (
                                    <Badge key={skill} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                  {hiddenSkillCount > 0 && !expandedCourseSkills[course.code] && (
                                    <button
                                      type="button"
                                      onClick={() => toggleCourseSkills(course.code)}
                                      className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                    >
                                      +{hiddenSkillCount} more
                                    </button>
                                  )}
                                  {hiddenSkillCount > 0 && expandedCourseSkills[course.code] && (
                                    <button
                                      type="button"
                                      onClick={() => toggleCourseSkills(course.code)}
                                      className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                    >
                                      Show fewer
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {hiddenCourseCount > 0 && (
                          <div className="mt-4 flex justify-center sm:justify-start">
                            <Button variant="outline" size="sm" onClick={() => toggleSemester(semester.id)}>
                              {isExpanded ? "Collapse" : `View all courses (+${hiddenCourseCount})`}
                            </Button>
                          </div>
                        )}
                      </Card>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">Pathway Signals</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            These are evidence types, not readiness percentages.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {displayedPathwaySignals.map((signal) => {
              const isExpanded = Boolean(expandedPathways[signal.cluster]);

              return (
                <Card key={signal.cluster} className="p-5 shadow-[var(--shadow-card)]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-foreground">{signal.cluster}</h4>
                      <p className="text-sm text-muted-foreground">{signal.note}</p>
                    </div>
                    <Badge variant={signal.level === "Foundation evidence" ? "default" : signal.level === "Emerging signal" ? "secondary" : "outline"}>
                      {signal.level}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mb-4"
                    onClick={() => togglePathwayDetails(signal.cluster)}
                  >
                    {isExpanded ? "Hide evidence details" : "View evidence details"}
                  </Button>
                  {isExpanded && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                      {signal.evidenceStatus.map((status) => (
                        <div key={`${signal.cluster}-${status.label}`} className="rounded-md border border-border bg-background p-3">
                          <p className="text-xs font-medium text-muted-foreground mb-1">{status.label}</p>
                          <Badge variant={evidenceStateVariant(status.state)} className="text-xs">
                            {status.state}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Evidence from courses</p>
                      <div className="flex flex-wrap gap-2">
                        {signal.evidenceCourses.map((course) => (
                          <Badge key={course} variant="secondary" className="text-xs">
                            {course}
                          </Badge>
                        ))}
                        {signal.evidence.map((item) => (
                          <Badge key={item} variant="outline" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">
                        {hasDisplayedCourseEvidence || hasStudentJourney ? "Missing skills to strengthen" : "Missing applied evidence"}
                      </p>
                      <ul className="space-y-1">
                        {signal.missingSkills.map((skill) => (
                          <li key={skill} className="text-sm text-muted-foreground flex gap-2">
                            <Target className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="p-5 shadow-[var(--shadow-card)] xl:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-semibold text-foreground">What-If Course Explorer</h3>
            </div>
            <Select value={selectedWhatIfId} onValueChange={setSelectedWhatIfId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a possible elective" />
              </SelectTrigger>
              <SelectContent>
                {whatIfCourses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="mt-5 rounded-md border border-border bg-accent/40 p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="font-semibold text-foreground">{selectedWhatIf.code}</p>
                  <p className="text-sm text-muted-foreground">{selectedWhatIf.name}</p>
                </div>
                <Badge variant={sourceVariant[selectedWhatIf.source]}>{selectedWhatIf.source}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{selectedWhatIf.impact}</p>
              <div className="flex flex-wrap gap-2">
                {selectedWhatIf.addedSkills.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5 shadow-[var(--shadow-card)] xl:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-semibold text-foreground">What This Could Strengthen</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              {selectedWhatIf.strengthens.map((cluster) => (
                <div key={cluster} className="rounded-md border border-border p-4">
                  <p className="font-medium text-foreground">{cluster}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    This elective could add applied evidence and make the pathway signal easier to explain.
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-md bg-muted/50 p-4">
              <p className="text-sm font-medium text-foreground mb-1">Suggested applied artifact</p>
              <p className="text-sm text-muted-foreground">{selectedWhatIf.project}</p>
            </div>
          </Card>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">Next Best Projects</h3>
          </div>
          {(hasDisplayedCourseEvidence || hasStudentJourney) && (
            <p className="text-sm text-muted-foreground mb-4">
              These project ideas are based on saved course evidence linked to your journey.
            </p>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {displayedProjects.map((project) => (
              <Card key={project.title} className="p-5 shadow-[var(--shadow-card)]">
                <Badge variant="secondary" className="mb-3">
                  {project.pathway}
                </Badge>
                <h4 className="text-lg font-semibold text-foreground mb-2">{project.title}</h4>
                <p className="text-sm text-muted-foreground mb-4">{project.outcome}</p>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Based on</p>
                    <div className="flex flex-wrap gap-2">
                      {project.evidence.map((item) => (
                        <Badge key={item} variant="outline" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Creates applied evidence for</p>
                    <div className="flex flex-wrap gap-2">
                      {project.builds.map((item) => (
                        <Badge key={item} variant="outline" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <AlertDialog open={pendingBulkAddSuggestions} onOpenChange={(open) => !open && setPendingBulkAddSuggestions(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Add template suggestions to your journey?</AlertDialogTitle>
            <AlertDialogDescription>
              This creates editable student-owned planning rows for template suggestions that are not already in your journey. It does not prove enrollment, and it does not mark courses completed or current.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkAddingSuggestions}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={addAllTemplateSuggestionsToJourney} disabled={isBulkAddingSuggestions}>
              {isBulkAddingSuggestions ? "Adding..." : "Add suggestions"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={Boolean(pendingDeleteCourse)} onOpenChange={(open) => !open && setPendingDeleteCourse(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from journey?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the course from your journey only. It will not delete saved Course Mapper results or course evidence.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingJourneyId)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={removeJourneyCourse} disabled={Boolean(deletingJourneyId)}>
              {deletingJourneyId ? "Removing..." : "Remove from journey"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CareerPlanner;
