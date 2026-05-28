import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  Sparkles,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";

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
  strength: number;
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
    strength: 78,
    evidenceCourses: ["CMPUT 201", "CMPUT 272"],
    evidence: ["C Programming", "Testing", "Memory Management", "Logic"],
    missingSkills: ["Larger implementation project", "Versioned portfolio artifact", "Systems debugging write-up"],
    note: "Completed programming evidence supports exploration toward software and systems roles, with applied project depth still needed.",
  },
  {
    cluster: "Data & Insights",
    level: "Emerging signal",
    strength: 58,
    evidenceCourses: ["STAT 151", "CMPUT 291"],
    evidence: ["Regression", "Data Interpretation", "SQL", "Data Modeling"],
    missingSkills: ["Dashboarding", "Data storytelling", "End-to-end dataset analysis"],
    note: "Statistics plus planned database work could strengthen a data pathway once applied analysis artifacts exist.",
  },
  {
    cluster: "Human Behavior & Research",
    level: "Emerging signal",
    strength: 62,
    evidenceCourses: ["PSYCO 104", "STAT 151"],
    evidence: ["Cognition", "Memory", "Motivation", "Research Methods"],
    missingSkills: ["Survey design", "User observation protocol", "Behavioral case study"],
    note: "Psychology coursework provides foundation evidence for behavioral research, UX research, and consumer insight exploration.",
  },
  {
    cluster: "Product & Innovation",
    level: "Supports exploration",
    strength: 44,
    evidenceCourses: ["CMPUT 201", "PSYCO 104"],
    evidence: ["Programming foundations", "Human Behavior", "Problem Framing"],
    missingSkills: ["User interviews", "Prototype testing", "Product requirements document"],
    note: "Technical and behavioral foundations support exploration toward product work, but role-specific methods are still light.",
  },
  {
    cluster: "Business & Strategy",
    level: "Supports exploration",
    strength: 38,
    evidenceCourses: ["ECON 281", "STAT 151"],
    evidence: ["Incentives", "Market Analysis", "Regression"],
    missingSkills: ["Market sizing", "Competitive analysis", "Decision memo"],
    note: "Planned economics plus statistics could open business/data/finance exploration after applied analysis work.",
  },
  {
    cluster: "Cybersecurity & Risk",
    level: "Supports exploration",
    strength: 32,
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
  const selectedWhatIf = whatIfCourses.find((course) => course.id === selectedWhatIfId) ?? whatIfCourses[0];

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
              See how completed, current, and planned courses combine into cautious pathway signals, missing skills, and applied project opportunities.
            </p>
          </div>
          <Link to="/course-mapper">
            <Button variant="outline">
              Map a single course <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">My Course Journey</h3>
          </div>
          <div className="space-y-5">
            {courseJourney.map((semester, idx) => (
              <div key={semester.id} className="relative pl-10">
                {idx !== courseJourney.length - 1 && <div className="absolute left-4 top-10 h-full w-px bg-border" />}
                <div className={`absolute left-0 top-1 rounded-full p-2 ${statusStyle[semester.status]}`}>
                  {semester.status === "completed" ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                </div>
                <Card className="p-5 shadow-[var(--shadow-card)]">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-foreground">{semester.name}</h4>
                      <p className="text-sm text-muted-foreground capitalize">{semester.status} courses</p>
                    </div>
                    <Badge variant={semester.status === "completed" ? "default" : semester.status === "current" ? "secondary" : "outline"}>
                      {semester.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {semester.courses.map((course) => (
                      <div key={course.code} className="rounded-md border border-border bg-background p-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-3">
                          <div>
                            <p className="text-sm font-semibold text-foreground">{course.code}</p>
                            <p className="text-sm text-muted-foreground">{course.name}</p>
                          </div>
                          <Badge variant={sourceVariant[course.source]} className="w-fit">
                            {course.source}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {course.evidence.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">Pathway Signals</h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pathwaySignals.map((signal) => (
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
                <Progress value={signal.strength} className="h-2 mb-4" />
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
                    <p className="text-sm font-medium text-foreground mb-2">Missing applied evidence</p>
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
            ))}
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {nextBestProjects.map((project) => (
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
    </div>
  );
};

export default CareerPlanner;
