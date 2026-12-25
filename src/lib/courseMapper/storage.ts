import { supabaseClient } from "@/integrations/supabase/client";
import { createId, readLocalRows, writeLocalRows } from "@/lib/localStore";
import type { CourseInput, CourseMap } from "./types";

const supabase = supabaseClient;

type LocalCourseInput = CourseInput & { id: string; user_id: string; created_at: string };
type LocalCourseMap = CourseMap & {
  id: string;
  user_id: string;
  course_input_id: string;
  created_at: string;
};
type LocalProjectFeedback = {
  id: string;
  user_id: string;
  course_map_id: string;
  role: string;
  project_title: string;
  feedback: string;
};

export async function saveCourseInput(userId: string, input: CourseInput) {
  if (!supabase) {
    const row: LocalCourseInput = {
      ...input,
      id: createId(),
      user_id: userId,
      created_at: new Date().toISOString(),
    };
    writeLocalRows("course_inputs", [...readLocalRows<LocalCourseInput>("course_inputs"), row]);
    return row;
  }

  const { data, error } = await supabase
    .from("course_inputs")
    .insert({ user_id: userId, ...input })
    .select()
    .single();
  if (error) throw error;
  if (!data) throw new Error("course_inputs insert returned no row");
  return data;
}

export async function saveCourseMap(userId: string, courseInputId: string, map: CourseMap) {
  if (!supabase) {
    const row: LocalCourseMap = {
      ...map,
      id: createId(),
      user_id: userId,
      course_input_id: courseInputId,
      created_at: new Date().toISOString(),
    };
    writeLocalRows("course_maps", [...readLocalRows<LocalCourseMap>("course_maps"), row]);
    return row;
  }

  const { data, error } = await supabase
    .from("course_maps")
    .insert({
      user_id: userId,
      course_input_id: courseInputId,
      summary: map.summary,
      skills: map.skills,
      roles: map.roles as any,
      missing_skills: map.missing_skills,
      next_steps: map.next_steps,
      generator_version: "mock-v1",
    })
    .select()
    .single();
  if (error) throw error;
  if (!data) throw new Error("course_maps insert returned no row");
  return data;
}

export async function loadRecentMaps(userId: string, limit = 50) {
  if (!supabase) {
    const inputs = new Map(readLocalRows<LocalCourseInput>("course_inputs").map((row) => [row.id, row]));
    return readLocalRows<LocalCourseMap>("course_maps")
      .filter((row) => row.user_id === userId)
      .reverse()
      .slice(0, limit)
      .map((row) => ({ ...row, course_inputs: inputs.get(row.course_input_id) ?? null }));
  }

  const { data, error } = await supabase
    .from("course_maps")
    .select(`
      id,
      summary,
      created_at,
      course_input_id,
      skills,
      roles,
      missing_skills,
      next_steps,
      course_inputs (
        university,
        program,
        year_of_study,
        course_code,
        course_name,
        course_description,
        syllabus,
        career_interests
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function upsertProjectFeedback(params: {
  userId: string;
  courseMapId: string;
  role: string;
  projectTitle: string;
  feedback: "interested" | "not_interested" | "completed";
}) {
  const { userId, courseMapId, role, projectTitle, feedback } = params;
  if (!supabase) {
    const rows = readLocalRows<LocalProjectFeedback>("project_feedback");
    const existing = rows.find(
      (row) =>
        row.user_id === userId &&
        row.course_map_id === courseMapId &&
        row.role === role &&
        row.project_title === projectTitle,
    );
    const saved: LocalProjectFeedback = {
      id: existing?.id ?? createId(),
      user_id: userId,
      course_map_id: courseMapId,
      role,
      project_title: projectTitle,
      feedback,
    };
    writeLocalRows("project_feedback", [...rows.filter((row) => row !== existing), saved]);
    return saved;
  }

  const { data, error } = await supabase
    .from("project_feedback")
    .upsert(
      {
        user_id: userId,
        course_map_id: courseMapId,
        role,
        project_title: projectTitle,
        feedback,
      },
      { onConflict: "user_id,course_map_id,role,project_title" }
    )
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("project_feedback upsert returned no row");
  return data[0];
}
