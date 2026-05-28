import { useEffect, useState } from "react";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { CourseInput } from "@/lib/courseMapper/types";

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
  onSubmit: (input: CourseInput) => void;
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

export const CourseInputForm = ({ loading, onSubmit, initialInput, onNewCourse }: Props) => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialInput) {
      setForm(inputToForm(initialInput));
      setErrors({});
    }
  }, [initialInput]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[i.path[0] as string] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    const v = parsed.data;
    onSubmit({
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
    });
  };

  const startNewCourse = () => {
    setForm(emptyForm);
    setErrors({});
    onNewCourse?.();
  };

  return (
    <Card className="p-6 shadow-[var(--shadow-card)]">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="university">University</Label>
          <Input id="university" value={form.university} onChange={set("university")} placeholder="e.g. MIT" />
        </div>
        <div>
          <Label htmlFor="program">Program</Label>
          <Input id="program" value={form.program} onChange={set("program")} placeholder="e.g. B.Sc. Computer Science" />
        </div>
        <div>
          <Label htmlFor="year">Year of study</Label>
          <Input id="year" type="number" min={1} max={10} value={form.year_of_study} onChange={set("year_of_study")} />
        </div>
        <div>
          <Label htmlFor="code">Course code</Label>
          <Input id="code" value={form.course_code} onChange={set("course_code")} placeholder="e.g. CS101" />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="name">Course name *</Label>
          <Input id="name" value={form.course_name} onChange={set("course_name")} placeholder="e.g. Introduction to Machine Learning" />
          {errors.course_name && <p className="text-xs text-destructive mt-1">{errors.course_name}</p>}
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="desc">Course description</Label>
          <Textarea id="desc" rows={3} value={form.course_description} onChange={set("course_description")} />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="syl">Syllabus text</Label>
          <Textarea id="syl" rows={6} value={form.syllabus} onChange={set("syllabus")} placeholder="Paste topics, weekly outline, learning outcomes..." />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="ci">Career interests (comma separated, optional)</Label>
          <Input id="ci" value={form.career_interests} onChange={set("career_interests")} placeholder="e.g. data, product, security" />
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
