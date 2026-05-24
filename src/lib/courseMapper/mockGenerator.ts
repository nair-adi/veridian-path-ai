import type { CourseInput, CourseMap, MappedRole, Signal } from "./types";

interface RoleSpec {
  role: string;
  keywords: string[];
  baseSkills: string[];
  projectTemplates: string[];
  bulletTemplates: string[];
}

const ROLE_CATALOG: RoleSpec[] = [
  {
    role: "Software Engineer",
    keywords: ["programming", "software", "algorithm", "data structure", "java", "python", "c++", "object", "code", "compiler"],
    baseSkills: ["Problem Solving", "OOP", "Version Control"],
    projectTemplates: [
      "Build a CLI tool that applies a {course} concept to a real dataset",
      "Open-source a small library demonstrating {course} techniques on GitHub",
    ],
    bulletTemplates: [
      "Implemented {course} concepts in a production-style project using modern tooling and unit tests",
      "Refactored {course} coursework into a reusable module, improving readability and test coverage",
    ],
  },
  {
    role: "Data Analyst",
    keywords: ["statistic", "data", "excel", "sql", "probability", "regression", "analysis", "visualization", "tableau"],
    baseSkills: ["SQL", "Excel", "Data Visualization", "Statistics"],
    projectTemplates: [
      "Analyze a public dataset using techniques from {course} and publish a dashboard",
      "Write a case study comparing two statistical methods covered in {course}",
    ],
    bulletTemplates: [
      "Applied {course} statistical methods to analyze a 10K+ row dataset, surfacing 3 actionable insights",
      "Built an interactive dashboard visualizing key metrics learned in {course}",
    ],
  },
  {
    role: "Machine Learning Engineer",
    keywords: ["machine learning", "ml", "neural", "ai", "deep", "model", "training", "tensorflow", "pytorch", "regression", "classification"],
    baseSkills: ["Python", "ML Frameworks", "Linear Algebra", "Model Evaluation"],
    projectTemplates: [
      "Train and benchmark a model from {course} on a Kaggle-style dataset",
      "Reproduce a paper covered in {course} and write up findings",
    ],
    bulletTemplates: [
      "Trained and evaluated a model from {course}, achieving measurable accuracy improvements over baseline",
      "Documented an end-to-end ML pipeline applying {course} techniques, including data prep and evaluation",
    ],
  },
  {
    role: "Product Manager",
    keywords: ["product", "management", "business", "user", "market", "strategy", "design thinking", "research"],
    baseSkills: ["User Research", "Prioritization", "Roadmapping", "Communication"],
    projectTemplates: [
      "Write a PRD for a feature that solves a problem discussed in {course}",
      "Conduct 5 user interviews around a topic from {course} and synthesize themes",
    ],
    bulletTemplates: [
      "Authored a product spec applying frameworks from {course} to a real user problem",
      "Led a small cross-functional exercise using methodologies from {course}",
    ],
  },
  {
    role: "Web Developer",
    keywords: ["web", "html", "css", "javascript", "react", "frontend", "backend", "node", "http", "api"],
    baseSkills: ["HTML/CSS", "JavaScript", "REST APIs", "Responsive Design"],
    projectTemplates: [
      "Ship a small web app that demonstrates a concept from {course}",
      "Build a portfolio page documenting your {course} projects",
    ],
    bulletTemplates: [
      "Built and deployed a responsive web app showcasing {course} concepts",
      "Integrated REST APIs in a project inspired by {course}",
    ],
  },
  {
    role: "Cybersecurity Analyst",
    keywords: ["security", "cryptography", "network", "encryption", "attack", "vulnerability", "cyber"],
    baseSkills: ["Network Fundamentals", "Threat Modeling", "Cryptography Basics"],
    projectTemplates: [
      "Set up a lab environment to demonstrate an attack/defense scenario from {course}",
      "Write a security audit checklist based on principles from {course}",
    ],
    bulletTemplates: [
      "Performed a controlled security analysis applying techniques from {course}",
      "Documented threat models for a sample system using frameworks from {course}",
    ],
  },
  {
    role: "UX Designer",
    keywords: ["design", "user", "interface", "ux", "ui", "wireframe", "prototype", "figma"],
    baseSkills: ["Wireframing", "Prototyping", "User Research", "Figma"],
    projectTemplates: [
      "Redesign an existing app's flow using principles from {course}",
      "Run a usability test on a prototype inspired by {course}",
    ],
    bulletTemplates: [
      "Designed and prototyped a user flow applying UX principles from {course}",
      "Conducted usability testing with 5 participants on a {course}-inspired prototype",
    ],
  },
  {
    role: "Cloud / DevOps Engineer",
    keywords: ["cloud", "aws", "azure", "gcp", "docker", "kubernetes", "ci", "cd", "devops", "infrastructure"],
    baseSkills: ["Linux", "Containers", "CI/CD", "Cloud Basics"],
    projectTemplates: [
      "Containerize a class project from {course} and deploy it to a free cloud tier",
      "Set up a CI/CD pipeline for a {course} project",
    ],
    bulletTemplates: [
      "Containerized and deployed a {course} project using Docker and a free cloud tier",
      "Configured CI/CD for a coursework repo, automating tests and deploys",
    ],
  },
];

const STOP = new Set(["the","and","of","to","a","in","for","on","with","an","is","or","as","by","from","this","that","be","are","at","it","we","you"]);

function tokens(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+ ]/g, " ")
    .split(/\s+/)
    .filter((t) => t && t.length > 2 && !STOP.has(t));
}

function score(spec: RoleSpec, blob: string, interests: string[]): number {
  const text = blob.toLowerCase();
  let s = 0;
  for (const kw of spec.keywords) if (text.includes(kw)) s += 2;
  for (const i of interests) {
    if (i && spec.role.toLowerCase().includes(i.toLowerCase())) s += 3;
    for (const kw of spec.keywords) if (i && kw.includes(i.toLowerCase())) s += 1;
  }
  return s;
}

function signalFor(s: number): Signal {
  if (s >= 6) return "Strong Signal";
  if (s >= 3) return "Moderate Signal";
  if (s >= 1) return "Early Signal";
  return "Weak Signal";
}

function extractSkills(blob: string, extras: string[]): string[] {
  const found = new Set<string>(extras);
  const candidates = [
    "Python","Java","C++","JavaScript","TypeScript","SQL","R","HTML","CSS","React","Node.js",
    "Statistics","Probability","Linear Algebra","Calculus","Algorithms","Data Structures",
    "Machine Learning","Deep Learning","NLP","Computer Vision",
    "Networking","Databases","Operating Systems","Cryptography",
    "Git","Docker","AWS","Linux","Agile","Figma",
  ];
  const text = blob.toLowerCase();
  for (const c of candidates) if (text.includes(c.toLowerCase())) found.add(c);
  const toks = tokens(blob);
  for (const t of toks.slice(0, 30)) {
    if (t.length > 4 && Math.random() < 0) found.add(t);
  }
  return Array.from(found).slice(0, 12);
}

export function generateMockCourseMap(input: CourseInput): CourseMap {
  const blob = `${input.course_name} ${input.course_description} ${input.syllabus}`;
  const scored = ROLE_CATALOG.map((spec) => ({ spec, s: score(spec, blob, input.career_interests) }))
    .sort((a, b) => b.s - a.s);

  const top = scored.slice(0, 4);
  const roles: MappedRole[] = top.map(({ spec, s }) => {
    const sig = signalFor(s);
    const why =
      sig === "Strong Signal"
        ? `${input.course_name} directly builds the core competencies needed for a ${spec.role}, including ${spec.baseSkills.slice(0,2).join(" and ")}.`
        : sig === "Moderate Signal"
        ? `${input.course_name} introduces concepts that overlap meaningfully with a ${spec.role} role, especially around ${spec.baseSkills[0]}.`
        : sig === "Early Signal"
        ? `${input.course_name} touches on foundational ideas relevant to a ${spec.role}, useful as an early stepping stone.`
        : `${input.course_name} has limited direct overlap with ${spec.role}, but transferable habits like structured thinking still apply.`;
    return {
      role: spec.role,
      signal: sig,
      why,
      mini_projects: spec.projectTemplates.map((t) => t.split("{course}").join(input.course_name)),
      resume_bullets: spec.bulletTemplates.map((t) => t.split("{course}").join(input.course_name)),
    };
  });

  const allRoleSkills = top.flatMap(({ spec }) => spec.baseSkills);
  const skills = extractSkills(blob, allRoleSkills.slice(0, 4));

  const missing = Array.from(
    new Set(top.flatMap(({ spec }) => spec.baseSkills).filter((s) => !skills.includes(s)))
  ).slice(0, 5);

  const summary =
    `${input.course_name}${input.course_code ? ` (${input.course_code})` : ""} is a ${input.program || "university"} course ` +
    `that focuses on ${tokens(blob).slice(0, 6).join(", ") || "core concepts of the field"}. ` +
    `Based on the syllabus, it aligns most strongly with ${top[0]?.spec.role || "broad technical roles"}.`;

  const next_steps = [
    `Build at least one portfolio project from the suggestions for ${top[0]?.spec.role || "your top role"}.`,
    `Close gaps in: ${missing.slice(0, 3).join(", ") || "advanced topics from the syllabus"}.`,
    `Pair this course with a hands-on project to convert knowledge into a resume bullet.`,
  ];

  return { summary, skills, roles, missing_skills: missing, next_steps };
}
