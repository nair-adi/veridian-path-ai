import type { ProgramTemplate, ProgramTemplateCourse, ProgramTemplateYearTermGroup } from "../types";

const BASE_COMPUTER_ENGINEERING_TEMPLATE = {
  university: "University of Alberta",
  faculty: "Faculty of Engineering",
  department: "Department of Electrical and Computer Engineering",
  program: "Computer Engineering",
  calendar_year: null,
} satisfies Omit<ProgramTemplate, "template_id" | "variant" | "source_label" | "source_url">;

const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    ...BASE_COMPUTER_ENGINEERING_TEMPLATE,
    template_id: "ualberta-computer-engineering-traditional",
    variant: "Traditional",
    source_label: "University of Alberta Calendar - Computer Engineering Traditional",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110564",
  },
  {
    ...BASE_COMPUTER_ENGINEERING_TEMPLATE,
    template_id: "ualberta-computer-engineering-coop",
    variant: "Co-op",
    source_label: "University of Alberta Calendar - Computer Engineering Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110567&returnto=20848",
  },
  {
    ...BASE_COMPUTER_ENGINEERING_TEMPLATE,
    template_id: "ualberta-computer-engineering-software-coop",
    variant: "Software Co-op",
    source_label: "University of Alberta Calendar - Computer Engineering Software Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110574&returnto=20848",
  },
  {
    ...BASE_COMPUTER_ENGINEERING_TEMPLATE,
    template_id: "ualberta-computer-engineering-nano-coop",
    variant: "Nano Co-op",
    source_label: "University of Alberta Calendar - Computer Engineering Nano Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110565",
  },
];

// Metadata-only MVP. Program course rows stay empty until exact course sequence facts are manually verified.
const PROGRAM_TEMPLATE_COURSES: ProgramTemplateCourse[] = [];

export const getProgramTemplates = (): ProgramTemplate[] =>
  PROGRAM_TEMPLATES.map((template) => ({ ...template }));

export const getProgramTemplateById = (id: string): ProgramTemplate | undefined => {
  const template = PROGRAM_TEMPLATES.find((item) => item.template_id === id);
  return template ? { ...template } : undefined;
};

export const getProgramTemplateCourses = (templateId: string): ProgramTemplateCourse[] =>
  PROGRAM_TEMPLATE_COURSES.filter((course) => course.template_id === templateId).map((course) => ({ ...course }));

export const groupTemplateCoursesByYearTerm = (templateId: string): ProgramTemplateYearTermGroup[] => {
  const groups = new Map<string, ProgramTemplateYearTermGroup>();

  getProgramTemplateCourses(templateId).forEach((course) => {
    const key = `${course.recommended_year}|${course.recommended_term ?? ""}`;
    if (!groups.has(key)) {
      groups.set(key, {
        recommended_year: course.recommended_year,
        recommended_term: course.recommended_term,
        courses: [],
      });
    }

    groups.get(key)?.courses.push({ ...course });
  });

  return Array.from(groups.values()).sort((a, b) => {
    if (a.recommended_year !== b.recommended_year) {
      return a.recommended_year - b.recommended_year;
    }

    return String(a.recommended_term ?? "").localeCompare(String(b.recommended_term ?? ""));
  });
};
