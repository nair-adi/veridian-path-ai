import { externalSupabase } from "@/integrations/supabase/externalClient";
import { STUDENT_COURSE_TERM_ORDER } from "@/lib/constants/studentJourney";
import type { StudentCourseInput, StudentCourseJourneyUpdateInput, StudentCourseRow } from "./types";

const supabase = externalSupabase;

const normalizeIdentityPart = (value?: string | number | null) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

export const normalizeStudentCourseIdentity = (input: {
  university?: string | null;
  program?: string | null;
  course_code: string;
  academic_year?: string | null;
  term?: string | null;
}) =>
  [
    normalizeIdentityPart(input.university),
    normalizeIdentityPart(input.program),
    normalizeIdentityPart(input.course_code),
    normalizeIdentityPart(input.academic_year),
    normalizeIdentityPart(input.term),
  ].join("|");

const studentCoursePayload = (userId: string, input: StudentCourseInput) => ({
  user_id: userId,
  university: input.university ?? null,
  program: input.program ?? null,
  catalogue_course_code: input.catalogue_course_code ?? null,
  course_code: input.course_code,
  course_name: input.course_name ?? null,
  academic_year: input.academic_year ?? null,
  term: input.term ?? null,
  course_status: input.course_status ?? null,
  course_source: input.course_source ?? null,
  selected_from_catalogue: input.selected_from_catalogue ?? false,
  course_input_id: input.course_input_id ?? null,
  latest_course_map_id: input.latest_course_map_id ?? null,
});

const sortStudentCourses = (rows: StudentCourseRow[]) =>
  [...rows].sort((a, b) => {
    const yearCompare = normalizeIdentityPart(a.academic_year).localeCompare(normalizeIdentityPart(b.academic_year));
    if (yearCompare !== 0) return yearCompare;

    const aTerm = a.term ? STUDENT_COURSE_TERM_ORDER[a.term] : Number.MAX_SAFE_INTEGER;
    const bTerm = b.term ? STUDENT_COURSE_TERM_ORDER[b.term] : Number.MAX_SAFE_INTEGER;
    if (aTerm !== bTerm) return aTerm - bTerm;

    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

const loadStudentCourseCandidates = async (userId: string, courseCode: string) => {
  const { data, error } = await supabase
    .from("student_courses")
    .select("*")
    .eq("user_id", userId)
    .ilike("course_code", courseCode);

  if (error) throw error;
  return (data ?? []) as StudentCourseRow[];
};

const findMatchingStudentCourse = (rows: StudentCourseRow[], input: StudentCourseInput) => {
  const identity = normalizeStudentCourseIdentity(input);
  return rows.find((row) => normalizeStudentCourseIdentity(row) === identity);
};

export async function upsertStudentCourse(userId: string, input: StudentCourseInput) {
  const payload = studentCoursePayload(userId, input);
  const candidates = await loadStudentCourseCandidates(userId, input.course_code);
  const existing = findMatchingStudentCourse(candidates, input);

  if (existing) {
    const { data, error } = await supabase
      .from("student_courses")
      .update(payload)
      .eq("id", existing.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new Error("student_courses update returned no row");
    return data as StudentCourseRow;
  }

  const { data, error } = await supabase
    .from("student_courses")
    .insert(payload)
    .select()
    .single();

  if (!error) {
    if (!data) throw new Error("student_courses insert returned no row");
    return data as StudentCourseRow;
  }

  if (error.code !== "23505") throw error;

  const retryCandidates = await loadStudentCourseCandidates(userId, input.course_code);
  const retryExisting = findMatchingStudentCourse(retryCandidates, input);
  if (!retryExisting) throw error;

  const { data: retryData, error: retryError } = await supabase
    .from("student_courses")
    .update(payload)
    .eq("id", retryExisting.id)
    .eq("user_id", userId)
    .select()
    .single();

  if (retryError) throw retryError;
  if (!retryData) throw new Error("student_courses retry update returned no row");
  return retryData as StudentCourseRow;
}

export async function loadStudentCourses(userId: string) {
  const { data, error } = await supabase
    .from("student_courses")
    .select("*")
    .eq("user_id", userId)
    .order("academic_year", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return sortStudentCourses((data ?? []) as StudentCourseRow[]);
}

export async function linkLatestCourseMap(
  userId: string,
  studentCourseId: string,
  params: {
    latestCourseMapId: string;
    courseInputId?: string | null;
  },
) {
  const updatePayload: {
    latest_course_map_id: string;
    course_input_id?: string | null;
  } = {
    latest_course_map_id: params.latestCourseMapId,
  };

  if ("courseInputId" in params) {
    updatePayload.course_input_id = params.courseInputId ?? null;
  }

  const { data, error } = await supabase
    .from("student_courses")
    .update(updatePayload)
    .eq("id", studentCourseId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("student_courses latest map link returned no row");
  return data as StudentCourseRow;
}

export async function updateStudentCourseJourney(
  userId: string,
  studentCourseId: string,
  input: StudentCourseJourneyUpdateInput,
) {
  const { data, error } = await supabase
    .from("student_courses")
    .update({
      academic_year: input.academic_year?.trim() || null,
      term: input.term ?? null,
      course_status: input.course_status,
      course_source: input.course_source ?? null,
    })
    .eq("id", studentCourseId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("student_courses journey update returned no row");
  return data as StudentCourseRow;
}

export async function deleteStudentCourse(userId: string, studentCourseId: string) {
  const { data, error } = await supabase
    .from("student_courses")
    .delete()
    .eq("id", studentCourseId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw error;
  if (!data) throw new Error("student_courses delete returned no row");
}
