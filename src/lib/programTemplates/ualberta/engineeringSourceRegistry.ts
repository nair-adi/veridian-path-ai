import type { ProgramTemplateSource } from "../types";

const BASE_UALBERTA_COMPUTER_ENGINEERING_SOURCE = {
  university: "University of Alberta",
  faculty: "Faculty of Engineering",
  department_or_school: "Department of Electrical and Computer Engineering",
  program: "Computer Engineering",
  degree_label: null,
  calendar_year: null,
  catoid: "69",
  confidence: "high",
  notes: null,
} satisfies Omit<ProgramTemplateSource, "source_id" | "variant" | "poid" | "source_label" | "source_url">;

const ENGINEERING_PROGRAM_SOURCES: ProgramTemplateSource[] = [
  {
    ...BASE_UALBERTA_COMPUTER_ENGINEERING_SOURCE,
    source_id: "ualberta-engineering-computer-engineering-traditional-catoid-69-poid-110564",
    variant: "Traditional",
    poid: "110564",
    source_label: "University of Alberta Calendar - Computer Engineering Traditional",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110564",
  },
  {
    ...BASE_UALBERTA_COMPUTER_ENGINEERING_SOURCE,
    source_id: "ualberta-engineering-computer-engineering-coop-catoid-69-poid-110567",
    variant: "Co-op",
    poid: "110567",
    source_label: "University of Alberta Calendar - Computer Engineering Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110567&returnto=20848",
  },
  {
    ...BASE_UALBERTA_COMPUTER_ENGINEERING_SOURCE,
    source_id: "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574",
    variant: "Software Co-op",
    poid: "110574",
    source_label: "University of Alberta Calendar - Computer Engineering Software Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110574&returnto=20848",
  },
  {
    ...BASE_UALBERTA_COMPUTER_ENGINEERING_SOURCE,
    source_id: "ualberta-engineering-computer-engineering-nano-coop-catoid-69-poid-110565",
    variant: "Nano Co-op",
    poid: "110565",
    source_label: "University of Alberta Calendar - Computer Engineering Nano Co-op",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110565",
  },
];

export const getProgramTemplateSources = (): ProgramTemplateSource[] =>
  ENGINEERING_PROGRAM_SOURCES.map((source) => ({ ...source }));

export const getProgramTemplateSourceById = (sourceId: string): ProgramTemplateSource | undefined => {
  const source = ENGINEERING_PROGRAM_SOURCES.find((item) => item.source_id === sourceId);
  return source ? { ...source } : undefined;
};

export const getProgramTemplateSourcesByProgram = (program: string): ProgramTemplateSource[] => {
  const normalizedProgram = program.trim().toLowerCase();
  return ENGINEERING_PROGRAM_SOURCES.filter((source) => source.program.toLowerCase() === normalizedProgram).map((source) => ({ ...source }));
};

export const getProgramTemplateSourcesByCalendarYear = (calendarYear: string | null): ProgramTemplateSource[] =>
  ENGINEERING_PROGRAM_SOURCES.filter((source) => source.calendar_year === calendarYear).map((source) => ({ ...source }));
