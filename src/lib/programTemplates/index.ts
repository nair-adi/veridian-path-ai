export type {
  ProgramTemplate,
  ProgramTemplateCourse,
  ProgramTemplateRequirementType,
  ProgramTemplateSource,
  ProgramTemplateSourceConfidence,
  ProgramTemplateYearTermGroup,
} from "./types";

export {
  getProgramTemplateById,
  getProgramTemplateCourses,
  getProgramTemplates,
  groupTemplateCoursesByYearTerm,
} from "./ualberta/computerEngineeringTemplates";

export {
  getProgramTemplateSourceById,
  getProgramTemplateSources,
  getProgramTemplateSourcesByCalendarYear,
  getProgramTemplateSourcesByProgram,
} from "./ualberta/engineeringSourceRegistry";
