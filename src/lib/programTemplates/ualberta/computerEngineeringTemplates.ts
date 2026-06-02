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

// Pilot promotion: verified safe candidates from UAlberta Calendar catoid=69 poid=110574.
const PROGRAM_TEMPLATE_COURSES: ProgramTemplateCourse[] = [
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "CMPUT 274",
    course_name: "Accelerated Introduction to the Foundations of Computation I",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 274 - Accelerated Introduction to the Foundations of Computation I",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "ECE 202",
    course_name: "Electrical Circuits I",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 202 - Electrical Circuits I",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "ECE 210",
    course_name: "Introduction to Digital Logic Design",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 210 - Introduction to Digital Logic Design",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "ENGG 299",
    course_name: "Orientation to Cooperative Education",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ENGG 299 - Orientation to Cooperative Education",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "MATH 201",
    course_name: "Differential Equations",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: MATH 201 - Differential Equations",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Fall",
    course_code: "MATH 209",
    course_name: "Calculus for Engineering III",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: MATH 209 - Calculus for Engineering III",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Winter",
    course_code: "CMPUT 272",
    course_name: "Formal Systems and Logic in Computing Science",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 272 - Formal Systems and Logic in Computing Science",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Winter",
    course_code: "CMPUT 275",
    course_name: "Accelerated Introduction to the Foundations of Computation II",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 275 - Accelerated Introduction to the Foundations of Computation II",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Winter",
    course_code: "ECE 212",
    course_name: "Introduction to Microprocessors",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 212 - Introduction to Microprocessors",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Winter",
    course_code: "ECE 240",
    course_name: "Continuous Time Signals and Systems",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 240 - Continuous Time Signals and Systems",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Winter",
    course_code: "PHYS 230",
    course_name: "Electricity and Magnetism",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: PHYS 230 - Electricity and Magnetism",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 2,
    recommended_term: "Summer",
    course_code: "WKEXP 901",
    course_name: "Engineering Work Experience I",
    requirement_type: "Co-op Work Term",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: WKEXP 901 - Engineering Work Experience I",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Fall",
    course_code: "ECE 311",
    course_name: "Computer Organization and Architecture",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 311 - Computer Organization and Architecture",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Fall",
    course_code: "ECE 321",
    course_name: "Software Requirements Engineering",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 321 - Software Requirements Engineering",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Fall",
    course_code: "ECE 325",
    course_name: "Object-Oriented Software Design",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 325 - Object-Oriented Software Design",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Fall",
    course_code: "STAT 235",
    course_name: "Introductory Statistics for Engineering",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: STAT 235 - Introductory Statistics for Engineering",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Winter",
    course_code: "WKEXP 902",
    course_name: "Engineering Work Experience II",
    requirement_type: "Co-op Work Term",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: WKEXP 902 - Engineering Work Experience II",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 3,
    recommended_term: "Summer",
    course_code: "WKEXP 903",
    course_name: "Engineering Work Experience III",
    requirement_type: "Co-op Work Term",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: WKEXP 903 - Engineering Work Experience III",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Fall",
    course_code: "CMPUT 291",
    course_name: "Introduction to File and Database Management",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 291 - Introduction to File and Database Management",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Fall",
    course_code: "CMPUT 301",
    course_name: "Introduction to Software Engineering",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 301 - Introduction to Software Engineering",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Fall",
    course_code: "CMPUT 379",
    course_name: "Operating System Concepts",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: CMPUT 379 - Operating System Concepts",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Fall",
    course_code: "ECE 322",
    course_name: "Software Testing and Maintenance Engineering",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 322 - Software Testing and Maintenance Engineering",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Winter",
    course_code: "ECE 315",
    course_name: "Computer Interfacing",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 315 - Computer Interfacing",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Winter",
    course_code: "ECE 421",
    course_name: "Exploring Software Development Domains",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 421 - Exploring Software Development Domains",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Winter",
    course_code: "ECE 487",
    course_name: "Data Communication Networks",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 487 - Data Communication Networks",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Winter",
    course_code: "ENGG 404",
    course_name: "Engineering Safety and Risk Management-Leadership in Risk Management",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ENGG 404 - Engineering Safety and Risk Management-Leadership in Risk Management",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 4,
    recommended_term: "Summer",
    course_code: "WKEXP 904",
    course_name: "Engineering Work Experience IV",
    requirement_type: "Co-op Work Term",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: WKEXP 904 - Engineering Work Experience IV",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 5,
    recommended_term: "Fall",
    course_code: "WKEXP 905",
    course_name: "Engineering Work Experience V",
    requirement_type: "Co-op Work Term",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: WKEXP 905 - Engineering Work Experience V",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 5,
    recommended_term: "Winter",
    course_code: "ECE 420",
    course_name: "Parallel and Distributed Programming",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 420 - Parallel and Distributed Programming",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 5,
    recommended_term: "Winter",
    course_code: "ECE 422",
    course_name: "Reliable and Secure Systems Design",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 422 - Reliable and Secure Systems Design",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 5,
    recommended_term: "Winter",
    course_code: "ECE 493",
    course_name: "Software Systems Design Project",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ECE 493 - Software Systems Design Project",
  },
  {
    template_id: "ualberta-computer-engineering-software-coop",
    recommended_year: 5,
    recommended_term: "Winter",
    course_code: "ENGG 400",
    course_name: "The Practice of the Engineering Profession",
    requirement_type: "Required",
    notes: "Verified safe candidate from UAlberta Calendar catoid=69 poid=110574; source excerpt: ENGG 400 - The Practice of the Engineering Profession",
  },
];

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
