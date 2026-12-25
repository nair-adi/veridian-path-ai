import type { CourseInput, CourseMap, MappedRole, Signal } from "./types";

interface RoleSpec {
  role: string;
  // Core keywords — strong evidence this course supports the role
  coreKeywords: string[];
  // Supporting keywords — partial/adjacent evidence
  supportKeywords: string[];
  foundationKeywords?: string[];
  methodKeywords?: string[];
  toolKeywords?: string[];
  appliedKeywords?: string[];
  strongKeywords?: string[];
  baseSkills: string[];
  projectTemplates: string[];
  bulletTemplates: string[];
  // If true, this role is "interest-gated": never goes above Early Signal
  // unless the course input explicitly contains its core keywords.
  interestGated?: boolean;
  psychologyGated?: boolean;
  technicalGated?: boolean;
}

const ROLE_CATALOG: RoleSpec[] = [
  {
    role: "Software Engineer",
    coreKeywords: [
      "programming","software","algorithm","data structure","compiler","debug","testing",
      "modular","version control","git","command line","cli","object-oriented","oop",
      "c programming"," c "," c,","c++","java","python","javascript","typescript","rust","go ",
    ],
    supportKeywords: ["code","function","module","library","unit test","refactor"],
    foundationKeywords: ["programming","software","algorithm","data structure","object-oriented","oop"],
    methodKeywords: ["debug","testing","unit test","modular","refactor","compiler"],
    toolKeywords: ["git","version control","command line","cli","c programming"," c "," c,","c++","java","python","javascript","typescript","rust","go "],
    appliedKeywords: ["project","assignment","implement","implemented","build","built","software development","methodology"],
    baseSkills: ["Problem Solving","Debugging","Testing","Version Control","Modular Programming"],
    projectTemplates: [
      "Build a small CLI tool in the language taught in {course}, with unit tests and a README",
      "Refactor a class assignment from {course} into a clean, modular library on GitHub",
    ],
    bulletTemplates: [
      "Implemented and tested a modular {course} project using version control and a structured debugging workflow",
      "Wrote unit tests and refactored coursework from {course} to improve readability and maintainability",
    ],
    technicalGated: true,
  },
  {
    role: "Systems Programmer",
    coreKeywords: [
      "memory management","pointer","pointers","systems programming","low-level","kernel",
      "operating system","embedded","assembly","c programming"," c ","manual memory",
    ],
    supportKeywords: ["allocation","stack","heap","performance","linker","compiler"],
    foundationKeywords: ["systems programming","operating system","low-level","memory management","pointer","pointers"],
    methodKeywords: ["memory management","manual memory","allocation","stack","heap","pointer","pointers"],
    toolKeywords: ["c programming"," c "," c,","assembly","compiler","linker","command line","cli"],
    appliedKeywords: ["project","assignment","implement","implemented","build","built","practical","methodology"],
    baseSkills: ["C Programming","Memory Management","Pointers","Debugging","Command-Line Tools"],
    projectTemplates: [
      "Implement a small memory allocator or data structure in C, demonstrating concepts from {course}",
      "Write a command-line utility in C that uses pointers and manual memory management",
    ],
    bulletTemplates: [
      "Built a C utility applying pointer arithmetic and manual memory management taught in {course}",
      "Used command-line tools and a debugger to diagnose and fix memory issues in a {course} project",
    ],
    technicalGated: true,
  },
  {
    role: "Embedded Software Developer",
    coreKeywords: ["embedded","firmware","microcontroller","arduino","stm32","rtos","hardware","driver"],
    supportKeywords: ["c programming"," c ","memory","pointer","low-level"],
    foundationKeywords: ["c programming"," c "," c,","memory management","pointer","pointers","low-level"],
    methodKeywords: ["firmware","driver","real-time","rtos"],
    toolKeywords: ["embedded","microcontroller","arduino","stm32","hardware"],
    appliedKeywords: ["prototype","sensor","hardware","firmware","embedded project"],
    baseSkills: ["C Programming","Memory Management","Microcontrollers","Hardware Interfacing","Real-Time Constraints"],
    projectTemplates: [
      "Prototype a small embedded project (e.g. Arduino) using C concepts from {course}",
      "Write firmware-style C code that reads a sensor and reacts within a fixed time budget",
    ],
    bulletTemplates: [
      "Wrote C code applying memory and pointer concepts from {course} in a small embedded-style project",
    ],
    technicalGated: true,
  },
  {
    role: "Data Analyst",
    coreKeywords: [
      "statistic","sql","dataset","data analysis","regression","tableau","power bi","dashboard",
      "excel","pandas","r programming","r language","using r","rstudio","tidyverse","ggplot",
      "statistical analysis in r",
    ],
    supportKeywords: ["statistical data","visualization","analytics","probability"],
    foundationKeywords: ["statistic","probability","regression","analytics"],
    methodKeywords: ["data analysis","dataset","visualization","dashboard"],
    toolKeywords: ["sql","tableau","power bi","excel","pandas","r programming","r language","using r","rstudio","tidyverse","ggplot","statistical analysis in r"],
    appliedKeywords: ["analysis","analyze","dashboard","report","case study","project"],
    baseSkills: ["SQL","Excel","Data Visualization","Statistics"],
    projectTemplates: [
      "Analyze a public dataset and publish a short write-up with charts",
      "Build a simple dashboard summarizing a dataset relevant to your interests",
    ],
    bulletTemplates: [
      "Analyzed a public dataset and summarized findings in a short report with charts",
    ],
    interestGated: true,
  },
  {
    role: "UX Researcher",
    coreKeywords: ["ux research","user research","user interview","usability","human behavior","behavior","cognition","perception"],
    supportKeywords: ["psychology","survey","observation","motivation","emotion","learning","social behavior"],
    foundationKeywords: ["human behavior","behavior","cognition","perception","psychology","motivation","emotion","learning","social behavior"],
    methodKeywords: ["ux research","user research","user interview","usability","survey","observation"],
    appliedKeywords: ["study","case study","project","lab","assignment","interview guide"],
    baseSkills: ["User Research","Human Behavior","Cognition","Behavioral Interpretation","Research Methods"],
    projectTemplates: [
      "Run a small usability observation study and connect user behavior to concepts from {course}",
      "Create a survey and interview guide that explores motivation, memory, or perception in a user experience",
    ],
    bulletTemplates: [
      "Conducted user observations and interpreted behavior through concepts from {course}",
      "Designed a lightweight UX research study using survey and interview methods",
    ],
    interestGated: true,
    psychologyGated: true,
  },
  {
    role: "Market Research Analyst",
    coreKeywords: ["market research","survey","consumer behavior","behavior","motivation","social behavior","personality"],
    supportKeywords: ["psychology","research method","experiment","emotion","perception","interpretation"],
    foundationKeywords: ["consumer behavior","behavior","motivation","social behavior","personality","psychology","emotion","perception"],
    methodKeywords: ["market research","survey","research method","survey design","consumer research","customer segmentation","pricing analysis","market data","campaign analysis","brand research"],
    appliedKeywords: ["case study","project","lab","assignment","analysis","analyze"],
    strongKeywords: ["market research","survey design","consumer research","customer segmentation","pricing analysis","market data","campaign analysis","brand research"],
    baseSkills: ["Research Methods","Human Behavior","Motivation","Social Behavior","Behavioral Interpretation"],
    projectTemplates: [
      "Design a short survey that studies how motivation or perception shapes consumer choices",
      "Analyze a consumer behavior case study using concepts from {course}",
    ],
    bulletTemplates: [
      "Built and interpreted a survey-based market research study using behavioral science concepts",
      "Analyzed consumer decision patterns through motivation and perception frameworks",
    ],
    interestGated: true,
    psychologyGated: true,
  },
  {
    role: "HR / People Analytics",
    coreKeywords: ["people analytics","human resources","workplace behavior","motivation","personality","social behavior"],
    supportKeywords: ["psychology","behavior","survey","research method","emotion","development"],
    foundationKeywords: ["motivation","personality","social behavior","psychology","behavior","emotion","development"],
    methodKeywords: ["people analytics","human resources","workplace behavior","survey","research method"],
    appliedKeywords: ["case study","project","lab","assignment","analysis","analyze"],
    baseSkills: ["Human Behavior","Motivation","Personality","Social Behavior","Research Methods"],
    projectTemplates: [
      "Create a workplace motivation survey and summarize patterns in employee behavior",
      "Write a people analytics case study connecting personality or development concepts to team dynamics",
    ],
    bulletTemplates: [
      "Applied behavioral science concepts to interpret workplace motivation and team behavior",
      "Designed a survey framework for studying employee motivation and social behavior",
    ],
    interestGated: true,
    psychologyGated: true,
  },
  {
    role: "Behavioral Research Assistant",
    coreKeywords: [
      "psychology","psychological","behavior","cognition","memory","learning","perception",
      "motivation","emotion","experiment","research method",
    ],
    supportKeywords: ["personality","development","social behavior","interpretation","survey","observation"],
    foundationKeywords: [
      "psychology","psychological","behavior","cognition","memory","learning","perception",
      "motivation","emotion","personality","development","social behavior",
    ],
    methodKeywords: ["experiment","research method","survey","observation","interpretation"],
    appliedKeywords: ["lab","project","assignment","study","case study","hypothesis","variables"],
    baseSkills: [
      "Human Behavior","Cognition","Memory","Learning","Perception","Motivation",
      "Emotion","Psychological Experiments","Research Methods",
    ],
    projectTemplates: [
      "Summarize a basic behavioral experiment and identify its hypothesis, variables, and interpretation",
      "Create a case study explaining memory, learning, motivation, or perception in everyday behavior",
    ],
    bulletTemplates: [
      "Interpreted behavioral evidence using cognition, memory, learning, and perception concepts from {course}",
      "Analyzed a psychological experiment by identifying variables, observations, and conclusions",
    ],
    psychologyGated: true,
  },
  {
    role: "Consumer Insights Analyst",
    coreKeywords: ["consumer insights","consumer behavior","behavior","motivation","emotion","perception","social behavior"],
    supportKeywords: ["psychology","survey","observation","personality","research method","interpretation"],
    foundationKeywords: ["consumer behavior","behavior","motivation","emotion","perception","social behavior","psychology","personality"],
    methodKeywords: ["consumer insights","survey","observation","research method","interpretation"],
    appliedKeywords: ["case study","project","assignment","analysis","analyze","report"],
    baseSkills: ["Human Behavior","Motivation","Emotion","Perception","Social Behavior","Research Methods"],
    projectTemplates: [
      "Analyze how motivation, emotion, or perception could influence a consumer decision",
      "Build a short consumer observation report using behavioral concepts from {course}",
    ],
    bulletTemplates: [
      "Applied behavioral science concepts to explain consumer motivation and decision patterns",
      "Created a consumer insights report grounded in observation and behavioral interpretation",
    ],
    interestGated: true,
    psychologyGated: true,
  },
  {
    role: "Machine Learning Engineer",
    coreKeywords: ["machine learning","neural network","deep learning","tensorflow","pytorch","model training","classification","regression"],
    supportKeywords: ["python","statistics","data","model"],
    baseSkills: ["Python","ML Frameworks","Linear Algebra","Model Evaluation","Statistics"],
    projectTemplates: [
      "Train a small baseline model on a public dataset and document the workflow",
    ],
    bulletTemplates: [
      "Trained and evaluated a baseline ML model on a public dataset, documenting the workflow end-to-end",
    ],
    interestGated: true,
  },
  {
    role: "Product Manager",
    coreKeywords: ["product management","user research","roadmap","prd","market analysis","user interview","product strategy"],
    supportKeywords: ["product","user","market","business"],
    baseSkills: ["User Research","Prioritization","Roadmapping","Communication","Market Analysis"],
    projectTemplates: [
      "Write a short PRD for a tool that would help students in your program",
      "Interview 3-5 peers about a problem you care about and synthesize themes",
    ],
    bulletTemplates: [
      "Drafted a product spec and conducted user interviews to validate a problem",
    ],
    interestGated: true,
  },
  {
    role: "Web Developer",
    coreKeywords: ["web","html","css","javascript","react","frontend","backend","node","http","rest api"],
    supportKeywords: ["api","client","server","browser"],
    baseSkills: ["HTML/CSS","JavaScript","REST APIs","Responsive Design"],
    projectTemplates: [
      "Ship a small responsive web app that demonstrates a concept from {course}",
    ],
    bulletTemplates: [
      "Built and deployed a responsive web app applying concepts from {course}",
    ],
    technicalGated: true,
  },
  {
    role: "Cybersecurity Analyst",
    coreKeywords: ["security","cryptography","encryption","vulnerability","threat","penetration","exploit","cyber"],
    supportKeywords: ["network","memory","pointer","debug","operating system"],
    baseSkills: ["Network Fundamentals","Threat Modeling","Cryptography Basics","Secure Coding"],
    projectTemplates: [
      "Audit a small program for common memory-safety issues and document findings",
      "Write a short threat-model checklist for a {course}-style project",
    ],
    bulletTemplates: [
      "Reviewed code for common security pitfalls using debugging and testing skills from {course}",
    ],
    technicalGated: true,
  },
  {
    role: "UX Designer",
    coreKeywords: ["ux","user interface","wireframe","prototype","figma","usability","interaction design","user research"],
    supportKeywords: ["design","user"],
    baseSkills: ["Wireframing","Prototyping","User Research","Figma"],
    projectTemplates: [
      "Sketch and prototype a redesign of a tool you use often",
    ],
    bulletTemplates: [
      "Prototyped and tested a small UX flow with peers",
    ],
    interestGated: true,
  },
  {
    role: "Cloud / DevOps Engineer",
    coreKeywords: ["cloud","aws","azure","gcp","docker","kubernetes","ci/cd","devops","infrastructure"],
    supportKeywords: ["linux","command line","cli","version control","git"],
    baseSkills: ["Linux","Containers","CI/CD","Cloud Basics"],
    projectTemplates: [
      "Containerize a class project and deploy it to a free cloud tier",
    ],
    bulletTemplates: [
      "Containerized and deployed a coursework project using Docker",
    ],
    technicalGated: true,
  },
];

// Candidate skills extracted ONLY when the text explicitly mentions them.
// Each entry: canonical skill label + match patterns (lowercased substrings).
const SKILL_CANDIDATES: { label: string; patterns: string[]; psychologyGated?: boolean }[] = [
  { label: "C Programming", patterns: ["c programming"," c ", " c,", " c.", " c;", "c language", "ansi c"] },
  { label: "C++", patterns: ["c++"] },
  { label: "Java", patterns: ["java"] },
  { label: "Python", patterns: ["python"] },
  { label: "JavaScript", patterns: ["javascript"] },
  { label: "TypeScript", patterns: ["typescript"] },
  { label: "Rust", patterns: ["rust"] },
  { label: "Go", patterns: [" go ", "golang"] },
  { label: "SQL", patterns: ["sql"] },
  { label: "R", patterns: ["r programming", "r language", "using r", "rstudio", "tidyverse", "ggplot", "statistical analysis in r"] },
  { label: "HTML", patterns: ["html"] },
  { label: "CSS", patterns: ["css"] },
  { label: "React", patterns: ["react"] },
  { label: "Node.js", patterns: ["node.js", "nodejs", "node "] },
  { label: "Memory Management", patterns: ["memory management", "manual memory", "heap", "stack allocation"] },
  { label: "Pointers", patterns: ["pointer"] },
  { label: "Debugging", patterns: ["debug", "gdb", "lldb"] },
  { label: "Testing", patterns: ["testing", "unit test", "test-driven", "tdd"] },
  { label: "Modular Programming", patterns: ["modular"] },
  { label: "Version Control", patterns: ["version control", "git", "github"] },
  { label: "Command-Line Development", patterns: ["command line", "command-line", "cli", "shell", "bash", "terminal"] },
  { label: "Software Tools", patterns: ["software tools", "build tools", "makefile", "toolchain"] },
  { label: "Algorithms", patterns: ["algorithm"] },
  { label: "Data Structures", patterns: ["data structure"] },
  { label: "Object-Oriented Programming", patterns: ["object-oriented", "object oriented", "oop"] },
  { label: "Operating Systems", patterns: ["operating system"] },
  { label: "Networking", patterns: ["network"] },
  { label: "Databases", patterns: ["database"] },
  { label: "Cryptography", patterns: ["cryptograph", "encryption"] },
  { label: "Statistics", patterns: ["statistic", "probability", "regression"] },
  { label: "Linear Algebra", patterns: ["linear algebra"] },
  { label: "Calculus", patterns: ["calculus"] },
  { label: "Machine Learning", patterns: ["machine learning", "neural network", "deep learning"] },
  { label: "Excel", patterns: ["excel", "spreadsheet"] },
  { label: "Data Visualization", patterns: ["data visualization", "dashboard", "tableau", "power bi"] },
  { label: "User Research", patterns: ["user research", "user interview"] },
  { label: "Figma", patterns: ["figma"] },
  { label: "Docker", patterns: ["docker"] },
  { label: "Linux", patterns: ["linux"] },
  { label: "AWS", patterns: ["aws", " amazon web"] },
  { label: "Agile", patterns: ["agile", "scrum"] },
  { label: "Embedded Systems", patterns: ["embedded", "microcontroller", "firmware"] },
  { label: "Human Behavior", patterns: ["human behavior", "behavior", "behaviour", "psychology", "psychological"], psychologyGated: true },
  { label: "Cognition", patterns: ["cognition", "cognitive"], psychologyGated: true },
  { label: "Memory", patterns: ["memory"], psychologyGated: true },
  { label: "Learning", patterns: ["learning"], psychologyGated: true },
  { label: "Perception", patterns: ["perception", "perceptual"], psychologyGated: true },
  { label: "Motivation", patterns: ["motivation", "motivational"], psychologyGated: true },
  { label: "Emotion", patterns: ["emotion", "emotional"], psychologyGated: true },
  { label: "Social Behavior", patterns: ["social behavior", "social behaviour", "social psychology"], psychologyGated: true },
  { label: "Behavioral Interpretation", patterns: ["behavioral interpretation", "behavioural interpretation", "interpret behavior", "interpretation of behavior"], psychologyGated: true },
  { label: "Psychological Experiments", patterns: ["psychological experiment", "psychology experiment", "experiment"], psychologyGated: true },
  { label: "Personality", patterns: ["personality"], psychologyGated: true },
  { label: "Development", patterns: ["development", "developmental"], psychologyGated: true },
  { label: "Research Methods", patterns: ["research method", "research methods", "survey", "observation"], psychologyGated: true },
];

const TECHNICAL_ROLES_REQUIRING_COURSE_EVIDENCE = new Set([
  "Software Engineer",
  "Systems Programmer",
  "Embedded Software Developer",
]);

const SKILL_EQUIVALENTS: Record<string, string[]> = {
  "Command-Line Tools": ["Command-Line Development"],
};

const STOP = new Set(["the","and","of","to","a","in","for","on","with","an","is","or","as","by","from","this","that","be","are","at","it","we","you","will","using","into","such"]);

const EXPLICIT_R_PHRASES = new Set([
  "r programming",
  "r language",
  "using r",
  "rstudio",
  "tidyverse",
  "ggplot",
  "statistical analysis in r",
]);

const PSYCHOLOGY_CONTEXT_PATTERNS = [
  "psychology",
  "psychological",
  "human behavior",
  "human behaviour",
  "cognitive",
  "cognition",
  "perception",
  "motivation",
  "emotion",
  "personality",
  "social behavior",
  "social behaviour",
  "behavioral findings",
  "behavioural findings",
  "psychological experiment",
  "psychological experiments",
];

const TECHNICAL_CONTEXT_PATTERNS = [
  "programming",
  "software",
  "software development",
  "code",
  "coding",
  "algorithm",
  "data structure",
  "data structures",
  "debug",
  "debugging",
  "testing",
  "unit test",
  "version control",
  "git",
  "command line",
  "command-line",
  "cli",
  "c programming",
  "java",
  "python",
  "javascript",
  "typescript",
  "web",
  "api",
  "network",
  "security",
  "cloud",
  "docker",
];

function normalize(text: string): string {
  // Pad with spaces so " c " style boundary patterns match at edges.
  return ` ${(text || "").toLowerCase().replace(/[\n\r\t]/g, " ").replace(/[^a-z0-9+#./, ;-]/g, " ").replace(/\s+/g, " ")} `;
}

function tokens(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+ ]/g, " ")
    .split(/\s+/)
    .filter((t) => t && t.length > 2 && !STOP.has(t));
}

function hasExplicitR(text: string, phrase: string): boolean {
  switch (phrase) {
    case "r programming":
      return text.includes(" r programming");
    case "r language":
      return text.includes(" r language");
    case "using r":
      return text.includes(" using r ") || text.includes(" using r,") || text.includes(" using r.") || text.includes(" using r;");
    case "statistical analysis in r":
      return text.includes(" statistical analysis in r ") || text.includes(" statistical analysis in r,") || text.includes(" statistical analysis in r.") || text.includes(" statistical analysis in r;");
    default:
      return text.includes(phrase);
  }
}

// Short keywords that also appear inside unrelated words, such as "git" in
// "digital", "aws" in "laws", or "java" in "javascript". Match these whole.
const WHOLE_WORD_PATTERNS = new Set(["git", "cli", "aws", "oop", "java", "rust", "excel", "react", "shell"]);

function matchesPattern(text: string, pattern: string): boolean {
  if (EXPLICIT_R_PHRASES.has(pattern)) {
    return hasExplicitR(text, pattern);
  }
  if (WHOLE_WORD_PATTERNS.has(pattern)) return new RegExp(`\\b${pattern}\\b`).test(text);
  return text.includes(pattern);
}

function hasPsychologyContext(text: string): boolean {
  return PSYCHOLOGY_CONTEXT_PATTERNS.some((pattern) => text.includes(pattern));
}

function hasTechnicalContext(text: string): boolean {
  return TECHNICAL_CONTEXT_PATTERNS.some((pattern) => matchesPattern(text, pattern));
}

function countMatches(text: string, keywords: string[]): { hits: number; matched: string[] } {
  let hits = 0;
  const matched: string[] = [];
  for (const kw of keywords) {
    if (matchesPattern(text, kw)) {
      hits += 1;
      matched.push(kw.trim());
    }
  }
  return { hits, matched };
}

function extractSkills(text: string): string[] {
  const found: string[] = [];
  const psychologyContext = hasPsychologyContext(text);
  for (const c of SKILL_CANDIDATES) {
    if (c.psychologyGated && !psychologyContext) continue;
    if (c.patterns.some((p) => matchesPattern(text, p))) found.push(c.label);
  }
  return Array.from(new Set(found));
}

function interestMatches(role: RoleSpec, interests: string[]): boolean {
  const lc = interests.map((i) => (i || "").toLowerCase()).filter(Boolean);
  if (lc.length === 0) return false;
  return lc.some((i) =>
    role.role.toLowerCase().includes(i) ||
    role.coreKeywords.some((k) => i.includes(k.trim()) || k.trim().includes(i)) ||
    role.baseSkills.some((s) => s.toLowerCase().includes(i) || i.includes(s.toLowerCase()))
  );
}

interface ScoredRole {
  spec: RoleSpec;
  signal: Signal;
  coreHits: string[];
  supportHits: string[];
  foundationHits: string[];
  methodHits: string[];
  toolHits: string[];
  appliedHits: string[];
  interestHit: boolean;
  evidenceLevel: "direct" | "foundation" | "interest" | "none";
}

function scoreRole(spec: RoleSpec, text: string, interests: string[]): ScoredRole {
  if (spec.psychologyGated && !hasPsychologyContext(text)) {
    return {
      spec,
      signal: "Weak Signal",
      coreHits: [],
      supportHits: [],
      foundationHits: [],
      methodHits: [],
      toolHits: [],
      appliedHits: [],
      interestHit: false,
      evidenceLevel: "none",
    };
  }

  if (spec.technicalGated && !hasTechnicalContext(text)) {
    return {
      spec,
      signal: "Weak Signal",
      coreHits: [],
      supportHits: [],
      foundationHits: [],
      methodHits: [],
      toolHits: [],
      appliedHits: [],
      interestHit: false,
      evidenceLevel: "none",
    };
  }

  const core = countMatches(text, spec.coreKeywords);
  const support = countMatches(text, spec.supportKeywords);
  const foundation = countMatches(text, spec.foundationKeywords ?? []);
  const method = countMatches(text, spec.methodKeywords ?? []);
  const tool = countMatches(text, spec.toolKeywords ?? []);
  const applied = countMatches(text, spec.appliedKeywords ?? []);
  const strong = countMatches(text, spec.strongKeywords ?? []);
  const interestHit = interestMatches(spec, interests);
  const usesEvidenceTiers = Boolean(
    spec.foundationKeywords?.length ||
    spec.methodKeywords?.length ||
    spec.toolKeywords?.length ||
    spec.appliedKeywords?.length
  );
  const directHits = method.hits + tool.hits + applied.hits;
  const foundationalHits = foundation.hits;
  const anyCourseEvidence = core.hits > 0 || support.hits > 0 || foundationalHits > 0 || directHits > 0;

  let signal: Signal;
  if (usesEvidenceTiers) {
    if (directHits >= 2 && (foundationalHits >= 1 || core.hits >= 2)) signal = "Strong Signal";
    else if (directHits >= 1 || foundationalHits >= 2 || core.hits >= 2) signal = "Moderate Signal";
    else if (foundationalHits >= 1 || core.hits >= 1 || support.hits >= 2 || interestHit) signal = "Early Signal";
    else signal = "Weak Signal";
  } else {
    if (core.hits >= 3) signal = "Strong Signal";
    else if (core.hits >= 2 || (core.hits >= 1 && support.hits >= 2)) signal = "Moderate Signal";
    else if (core.hits >= 1 || support.hits >= 2 || interestHit) signal = "Early Signal";
    else signal = "Weak Signal";
  }

  // Interest alone is exploratory only; it never creates Moderate/Strong.
  if (!anyCourseEvidence) {
    signal = interestHit ? "Early Signal" : "Weak Signal";
  }

  if (signal === "Strong Signal" && spec.strongKeywords?.length && strong.hits === 0) {
    signal = "Moderate Signal";
  }

  const evidenceLevel =
    directHits > 0
      ? "direct"
      : foundationalHits > 0 || core.hits > 0 || support.hits > 0
      ? "foundation"
      : interestHit
      ? "interest"
      : "none";

  return {
    spec,
    signal,
    coreHits: core.matched,
    supportHits: support.matched,
    foundationHits: foundation.matched,
    methodHits: method.matched,
    toolHits: tool.matched,
    appliedHits: applied.matched,
    interestHit,
    evidenceLevel,
  };
}

function hasCourseEvidence(scored: ScoredRole): boolean {
  return (
    scored.coreHits.length > 0 ||
    scored.supportHits.length > 0 ||
    scored.foundationHits.length > 0 ||
    scored.methodHits.length > 0 ||
    scored.toolHits.length > 0 ||
    scored.appliedHits.length > 0
  );
}

function hasEnoughEvidenceForRole(scored: ScoredRole): boolean {
  if (TECHNICAL_ROLES_REQUIRING_COURSE_EVIDENCE.has(scored.spec.role)) {
    return hasCourseEvidence(scored);
  }
  return hasCourseEvidence(scored) || scored.interestHit;
}

function hasDetectedSkill(skill: string, skillsLc: Set<string>): boolean {
  if (skillsLc.has(skill.toLowerCase())) return true;
  return (SKILL_EQUIVALENTS[skill] ?? []).some((equivalent) => skillsLc.has(equivalent.toLowerCase()));
}

function buildWhy(scored: ScoredRole, courseName: string, courseSkills: string[]): string {
  const { spec, signal, coreHits, supportHits, foundationHits, methodHits, toolHits, appliedHits, interestHit, evidenceLevel } = scored;
  const directEvidence = Array.from(new Set([...methodHits, ...toolHits, ...appliedHits])).slice(0, 4);
  const foundationEvidence = Array.from(new Set([...foundationHits, ...coreHits, ...supportHits])).slice(0, 4);
  const evidence = evidenceLevel === "direct" ? directEvidence : foundationEvidence;
  const courseSkillsLc = new Set(courseSkills.map((cs) => cs.toLowerCase()));
  const missingForRole = spec.baseSkills.filter((s) => !hasDetectedSkill(s, courseSkillsLc)).slice(0, 3);

  const evidencePart =
    evidenceLevel === "direct" && evidence.length
      ? `Course evidence: direct applied evidence includes ${evidence.join(", ")}.`
      : evidenceLevel === "foundation" && evidence.length
      ? `Course evidence: foundational overlap includes ${evidence.join(", ")}.`
      : interestHit
      ? `Course evidence: limited direct course evidence; this is a future pairing direction based on stated interest.`
      : `Course evidence: no direct overlap found in the course text.`;

  const gapPart = missingForRole.length
    ? ` To strengthen this path, add experience with ${missingForRole.join(", ")}.`
    : "";

  const framing =
    signal === "Strong Signal"
      ? `${courseName} directly supports core skills for a ${spec.role}.`
      : signal === "Moderate Signal"
      ? `${courseName} overlaps meaningfully with a ${spec.role} role.`
      : signal === "Early Signal"
      ? `${courseName} is an early stepping stone toward a ${spec.role} path.`
      : `${courseName} has limited direct overlap with ${spec.role}.`;

  return `${framing} ${evidencePart}${gapPart}`;
}

export function generateMockCourseMap(input: CourseInput): CourseMap {
  const rawBlob = `${input.course_name} ${input.course_description} ${input.syllabus}`;
  const text = normalize(rawBlob);

  // 1. Evidence-based skills: only what the text actually mentions.
  const skills = extractSkills(text);

  // 2. Score every role, then pick top roles by signal.
  const scored = ROLE_CATALOG.map((spec) => scoreRole(spec, text, input.career_interests));

  const signalRank: Record<Signal, number> = {
    "Strong Signal": 3,
    "Moderate Signal": 2,
    "Early Signal": 1,
    "Weak Signal": 0,
  };

  // Keep roles with at least Early Signal, but do not invent unsupported
  // technical roles for unrelated standalone courses.
  let chosen = scored
    .filter((r) => r.signal !== "Weak Signal" && hasEnoughEvidenceForRole(r))
    .sort(
      (a, b) =>
        signalRank[b.signal] - signalRank[a.signal] ||
        Number(b.evidenceLevel === "direct") - Number(a.evidenceLevel === "direct") ||
        b.coreHits.length - a.coreHits.length
    );

  if (chosen.length === 0) {
    chosen = scored
      .slice()
      .filter(hasEnoughEvidenceForRole)
      .sort(
        (a, b) =>
          Number(hasCourseEvidence(b)) - Number(hasCourseEvidence(a)) ||
          Number(b.interestHit) - Number(a.interestHit) ||
          b.coreHits.length - a.coreHits.length ||
          b.supportHits.length - a.supportHits.length
      )
      .slice(0, 3);
  } else {
    chosen = chosen.slice(0, 4);
  }

  const roles: MappedRole[] = chosen.map((sr) => ({
    role: sr.spec.role,
    signal: sr.signal,
    why: buildWhy(sr, input.course_name, skills),
    mini_projects: sr.spec.projectTemplates.map((t) => t.split("{course}").join(input.course_name)),
    resume_bullets: sr.spec.bulletTemplates.map((t) => t.split("{course}").join(input.course_name)),
  }));

  // 3. Missing skills = base skills of chosen roles that the course did NOT mention.
  const skillsLc = new Set(skills.map((s) => s.toLowerCase()));
  const missing_skills = Array.from(
    new Set(
      chosen
        .flatMap((sr) => sr.spec.baseSkills)
        .filter((s) => !hasDetectedSkill(s, skillsLc))
    )
  ).slice(0, 6);

  const topRole = chosen[0]?.spec.role || "broad career roles";
  const topicHints = tokens(rawBlob).slice(0, 6).join(", ") || "core concepts of the field";
  const summary =
    `${input.course_name}${input.course_code ? ` (${input.course_code})` : ""} is a ${input.program || "university"} course ` +
    `that focuses on ${topicHints}. Based on the syllabus, it aligns most strongly with ${topRole}.`;

  const next_steps = [
    `Build at least one portfolio project from the suggestions for ${topRole}.`,
    missing_skills.length
      ? `Close gaps in: ${missing_skills.slice(0, 3).join(", ")}.`
      : `Deepen the topics already covered by shipping a small project end-to-end.`,
    `Pair this course with a hands-on project to convert knowledge into a resume bullet.`,
  ];

  return { summary, skills, roles, missing_skills, next_steps };
}
