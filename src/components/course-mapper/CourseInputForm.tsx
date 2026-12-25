import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { searchCourses, type PublicCatalogueCourse } from "@/lib/catalogue";
import type { CourseInput } from "@/lib/courseMapper/types";
import type { StudentCourseSource, StudentCourseStatus, StudentCourseTerm } from "@/lib/studentCourses";
import {
  STUDENT_COURSE_SOURCES,
  STUDENT_COURSE_STATUSES,
  STUDENT_COURSE_TERMS,
} from "@/lib/constants/studentJourney";

const schema = z.object({
  university: z.string().trim().max(200).optional().default(""),
  program: z.string().trim().max(200).optional().default(""),
  year_of_study: z.coerce.number().int().min(1).max(10).optional().default(1),
  course_code: z.string().trim().max(50).optional().default(""),
  course_name: z.string().trim().min(1, "Course name is required").max(200),
  course_description: z.string().trim().max(5000).optional().default(""),
  syllabus: z.string().trim().max(20000).optional().default(""),
  career_interests: z.string().trim().max(500).optional().default(""),
});

interface Props {
  loading: boolean;
  onSubmit: (input: CourseInput, journey?: CourseJourneyMetadata | null) => void;
  initialInput?: CourseInput | null;
  onNewCourse?: () => void;
}

const emptyForm = {
  university: "",
  program: "",
  year_of_study: "1",
  course_code: "",
  course_name: "",
  course_description: "",
  syllabus: "",
  career_interests: "",
};

const emptyJourneyForm = {
  academic_year: "",
  term: "",
  course_status: "",
  course_source: "",
};

export interface CourseJourneyMetadata {
  academic_year?: string | null;
  term?: StudentCourseTerm | null;
  course_status: StudentCourseStatus;
  course_source?: StudentCourseSource | null;
  selected_from_catalogue?: boolean;
  catalogue_course_code?: string | null;
}

const inputToForm = (input: CourseInput) => ({
  university: input.university || "",
  program: input.program || "",
  year_of_study: String(input.year_of_study || 1),
  course_code: input.course_code || "",
  course_name: input.course_name || "",
  course_description: input.course_description || "",
  syllabus: input.syllabus || "",
  career_interests: input.career_interests?.join(", ") || "",
});

type CatalogueTrackedField = "program" | "course_name" | "course_description";

type LastCatalogueApplied = Partial<Record<CatalogueTrackedField, string>>;

const resolveCatalogueField = (
  field: CatalogueTrackedField,
  currentValue: string,
  selectedValue: string | null,
  previousApplied: LastCatalogueApplied,
) => {
  if (selectedValue !== null && selectedValue !== "") {
    return { value: selectedValue, appliedValue: selectedValue };
  }

  if (previousApplied[field] && currentValue === previousApplied[field]) {
    return { value: "", appliedValue: undefined };
  }

  return { value: currentValue, appliedValue: undefined };
};

const hasVerifiedCatalogueDetails = (course: PublicCatalogueCourse) =>
  Boolean(
    course.course_name ||
      course.units !== null ||
      course.prerequisites_text ||
      course.corequisites_text ||
      course.credit_restrictions,
  );

export const CourseInputForm = ({ loading, onSubmit, initialInput, onNewCourse }: Props) => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [catalogueQuery, setCatalogueQuery] = useState("");
  const [lastCatalogueApplied, setLastCatalogueApplied] = useState<LastCatalogueApplied>({});
  const [selectedCatalogueCourse, setSelectedCatalogueCourse] = useState<PublicCatalogueCourse | null>(null);
  const [addToJourney, setAddToJourney] = useState(false);
  const [journeyForm, setJourneyForm] = useState(emptyJourneyForm);

  const catalogueResults = useMemo(
    () => (catalogueQuery.trim() ? searchCourses(catalogueQuery).slice(0, 6) : []),
    [catalogueQuery],
  );

  useEffect(() => {
    if (initialInput) {
      setForm(inputToForm(initialInput));
      setErrors({});
      setLastCatalogueApplied({});
      setSelectedCatalogueCourse(null);
      setAddToJourney(false);
      setJourneyForm(emptyJourneyForm);
    }
  }, [initialInput]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const setJourney = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setJourneyForm((f) => ({ ...f, [k]: e.target.value }));

  const applyCatalogueCourse = (course: PublicCatalogueCourse) => {
    const catalogueProgram = course.department || course.faculty || null;
    const program = resolveCatalogueField("program", form.program, catalogueProgram, lastCatalogueApplied);
    const courseName = resolveCatalogueField("course_name", form.course_name, course.course_name, lastCatalogueApplied);
    const courseDescription = resolveCatalogueField(
      "course_description",
      form.course_description,
      course.description,
      lastCatalogueApplied,
    );

    setForm({
      ...form,
      university: course.university || form.university,
      program: program.value,
      course_code: course.course_code || form.course_code,
      course_name: courseName.value,
      course_description: courseDescription.value,
    });
    setLastCatalogueApplied({
      ...(program.appliedValue ? { program: program.appliedValue } : {}),
      ...(courseName.appliedValue ? { course_name: courseName.appliedValue } : {}),
      ...(courseDescription.appliedValue ? { course_description: courseDescription.appliedValue } : {}),
    });
    setSelectedCatalogueCourse(course);
    setErrors({});
    setCatalogueQuery("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[i.path[0] as string] = i.message));
      setErrors(errs);
      return;
    }

    if (addToJourney && !journeyForm.course_status) {
      setErrors({ journey: "Choose a course status before adding this course to your journey." });
      return;
    }

    setErrors({});
    const v = parsed.data;
    const input = {
      university: v.university,
      program: v.program,
      year_of_study: v.year_of_study,
      course_code: v.course_code,
      course_name: v.course_name,
      course_description: v.course_description,
      syllabus: v.syllabus,
      career_interests: v.career_interests
        ? v.career_interests.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    };

    const journey: CourseJourneyMetadata | null = addToJourney
      ? {
          academic_year: journeyForm.academic_year.trim() || null,
          term: (journeyForm.term || null) as StudentCourseTerm | null,
          course_status: journeyForm.course_status as StudentCourseStatus,
          course_source: (journeyForm.course_source || null) as StudentCourseSource | null,
          selected_from_catalogue: Boolean(selectedCatalogueCourse),
          catalogue_course_code: selectedCatalogueCourse?.course_code ?? null,
        }
      : null;

    onSubmit(input, journey);
  };

  const startNewCourse = () => {
    setForm(emptyForm);
    setErrors({});
    setCatalogueQuery("");
    setLastCatalogueApplied({});
    setSelectedCatalogueCourse(null);
    setAddToJourney(false);
    setJourneyForm(emptyJourneyForm);
    onNewCourse?.();
  };

  return (
    <Card className="p-6 shadow-[var(--shadow-card)]">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 rounded-md border border-border bg-muted/30 p-4">
          <Label htmlFor="catalogue-search">Search catalogue courses</Label>
          <Input
            id="catalogue-search"
            value={catalogueQuery}
            onChange={(e) => setCatalogueQuery(e.target.value)}
            placeholder="e.g. ECE 202 or ece209a"
            className="mt-2"
          />
          {catalogueResults.length > 0 && (
            <div className="mt-3 grid gap-2">
              {catalogueResults.map((course) => (
                <button
                  key={course.course_code}
                  type="button"
                  onClick={() => applyCatalogueCourse(course)}
                  className="rounded-md border border-border bg-card px-3 py-2 text-left transition-colors hover:bg-accent"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-medium text-foreground">{course.course_code}</span>
                    <span className="text-xs text-muted-foreground">
                      {course.course_name || "Title pending verification"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        {selectedCatalogueCourse && (
          <div className="md:col-span-2 rounded-md border border-border bg-card p-3">
            <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h4 className="text-sm font-semibold text-foreground">Catalogue Details</h4>
              <span className="text-xs font-medium text-muted-foreground">{selectedCatalogueCourse.course_code}</span>
            </div>
            {!hasVerifiedCatalogueDetails(selectedCatalogueCourse) && (
              <p className="text-sm text-muted-foreground">Details pending verification</p>
            )}
            <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {selectedCatalogueCourse.course_name && (
                <div>
                  <dt className="text-xs text-muted-foreground">Course name</dt>
                  <dd className="font-medium text-foreground">{selectedCatalogueCourse.course_name}</dd>
                </div>
              )}
              {selectedCatalogueCourse.units !== null && (
                <div>
                  <dt className="text-xs text-muted-foreground">Units</dt>
                  <dd className="font-medium text-foreground">{selectedCatalogueCourse.units}</dd>
                </div>
              )}
              {selectedCatalogueCourse.prerequisites_text && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Prerequisites</dt>
                  <dd className="font-medium text-foreground">{selectedCatalogueCourse.prerequisites_text}</dd>
                </div>
              )}
              {selectedCatalogueCourse.corequisites_text && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Corequisites</dt>
                  <dd className="font-medium text-foreground">{selectedCatalogueCourse.corequisites_text}</dd>
                </div>
              )}
              {selectedCatalogueCourse.credit_restrictions && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Credit restrictions</dt>
                  <dd className="font-medium text-foreground">{selectedCatalogueCourse.credit_restrictions}</dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Source</dt>
                <dd>
                  <a
                    href={selectedCatalogueCourse.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    UAlberta ECE catalogue
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        )}
        <div>
          <Label htmlFor="university">University</Label>
          <Input id="university" maxLength={200} value={form.university} onChange={set("university")} placeholder="e.g. MIT" />
        </div>
        <div>
          <Label htmlFor="program">Program</Label>
          <Input id="program" maxLength={200} value={form.program} onChange={set("program")} placeholder="e.g. B.Sc. Computer Science" />
        </div>
        <div>
          <Label htmlFor="year">Year of study</Label>
          <Input id="year" type="number" min={1} max={10} value={form.year_of_study} onChange={set("year_of_study")} />
        </div>
        <div>
          <Label htmlFor="code">Course code</Label>
          <Input id="code" maxLength={50} value={form.course_code} onChange={set("course_code")} placeholder="e.g. CS101" />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="name">Course name *</Label>
          <Input id="name" maxLength={200} value={form.course_name} onChange={set("course_name")} placeholder="e.g. Introduction to Machine Learning" />
          {errors.course_name && <p className="text-xs text-destructive mt-1">{errors.course_name}</p>}
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="desc">Course description</Label>
          <Textarea id="desc" maxLength={5000} rows={3} value={form.course_description} onChange={set("course_description")} />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="syl">Syllabus text</Label>
          <Textarea id="syl" maxLength={20000} rows={6} value={form.syllabus} onChange={set("syllabus")} placeholder="Paste topics, weekly outline, learning outcomes..." />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="ci">Career interests (comma separated, optional)</Label>
          <Input id="ci" maxLength={500} value={form.career_interests} onChange={set("career_interests")} placeholder="e.g. data, product, security" />
        </div>
        <div className="md:col-span-2 rounded-md border border-border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id="add-to-journey"
              checked={addToJourney}
              onCheckedChange={(checked) => {
                const enabled = checked === true;
                setAddToJourney(enabled);
                if (!enabled) {
                  setJourneyForm(emptyJourneyForm);
                  setErrors((current) => {
                    const { journey, ...rest } = current;
                    return rest;
                  });
                }
              }}
            />
            <Label htmlFor="add-to-journey" className="cursor-pointer">
              Add this course to my journey
            </Label>
          </div>
          {addToJourney && (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="course-status">Course status *</Label>
                <Select
                  value={journeyForm.course_status}
                  onValueChange={(value) => setJourneyForm((f) => ({ ...f, course_status: value }))}
                >
                  <SelectTrigger id="course-status">
                    <SelectValue placeholder="Choose a status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENT_COURSE_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.journey && <p className="text-xs text-destructive mt-1">{errors.journey}</p>}
              </div>
              <div>
                <Label htmlFor="academic-year">Academic year</Label>
                <Input
                  id="academic-year"
                  value={journeyForm.academic_year}
                  onChange={setJourney("academic_year")}
                  placeholder="e.g. 2025-2026"
                />
              </div>
              <div>
                <Label htmlFor="journey-term">Term</Label>
                <Select
                  value={journeyForm.term}
                  onValueChange={(value) => setJourneyForm((f) => ({ ...f, term: value }))}
                >
                  <SelectTrigger id="journey-term">
                    <SelectValue placeholder="Optional" />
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
                <Label htmlFor="course-source">Course source</Label>
                <Select
                  value={journeyForm.course_source}
                  onValueChange={(value) => setJourneyForm((f) => ({ ...f, course_source: value }))}
                >
                  <SelectTrigger id="course-source">
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENT_COURSE_SOURCES.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
        <div className="md:col-span-2 flex flex-col gap-2 sm:flex-row">
          <Button type="submit" disabled={loading} className="w-full md:w-auto">
            {loading ? "Generating..." : "Generate Course Map"}
          </Button>
          <Button type="button" variant="outline" disabled={loading} onClick={startNewCourse} className="w-full md:w-auto">
            New Course
          </Button>
        </div>
      </form>
    </Card>
  );
};
