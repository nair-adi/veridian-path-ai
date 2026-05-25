import { supabase } from "@/integrations/supabase/client";
import type { CourseInput, CourseMap } from "./types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
// One-time dev log so it's visible in the browser console
// eslint-disable-next-line no-console
console.log("[CourseMapper] Supabase URL in use:", SUPABASE_URL);

export async function saveCourseInput(userId: string, input: CourseInput) {
  const { data, error } = await supabase
    .from("course_inputs")
    .insert({ user_id: userId, ...input })
    .select()
    .single();
  // eslint-disable-next-line no-console
  console.log("[CourseMapper] course_inputs insert result:", { data, error });
  if (error) throw error;
  if (!data) throw new Error("course_inputs insert returned no row");
  return data;
}

export async function saveCourseMap(userId: string, courseInputId: string, map: CourseMap) {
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
  // eslint-disable-next-line no-console
  console.log("[CourseMapper] course_maps insert result:", { data, error });
  if (error) throw error;
  if (!data) throw new Error("course_maps insert returned no row");
  return data;
}

export async function loadRecentMaps(userId: string, limit = 10) {
  const { data, error } = await supabase
    .from("course_maps")
    .select("id, summary, created_at, course_input_id, skills, roles, missing_skills, next_steps")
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
  // eslint-disable-next-line no-console
  console.log("[CourseMapper] project_feedback upsert result:", { data, error });
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("project_feedback upsert returned no row");
  return data[0];
}
