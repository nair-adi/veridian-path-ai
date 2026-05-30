export type {
  ProgramTemplate,
  ProgramTemplateCourse,
  ProgramTemplateRequirementType,
  ProgramTemplateYearTermGroup,
} from "./types";

export {
  getProgramTemplateById,
  getProgramTemplateCourses,
  getProgramTemplates,
  groupTemplateCoursesByYearTerm,
} from "./ualberta/computerEngineeringTemplates";
