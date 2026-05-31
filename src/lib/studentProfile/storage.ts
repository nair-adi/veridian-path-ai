import { externalSupabase } from "@/integrations/supabase/externalClient";
import {
  deriveEngineeringStageFromYearOfStudy,
  matchActiveProgramTemplate,
  validateStudentProfileInput,
} from "./onboarding";
import type { StudentProfileRow, StudentProfileUpsertInput } from "./types";

const supabase = externalSupabase;

const profilePayload = (userId: string, input: StudentProfileUpsertInput) => {
  const templateMatch = matchActiveProgramTemplate(input);
  const engineeringStage = input.year_of_study
    ? deriveEngineeringStageFromYearOfStudy(input.year_of_study)
    : input.engineering_stage;
  const activeTemplateId =
    "active_template_id" in input
      ? input.active_template_id ?? null
      : templateMatch.status === "matched"
        ? templateMatch.active_template_id
        : null;

  return {
    user_id: userId,
    university: input.university,
    faculty: input.faculty,
    engineering_stage: engineeringStage,
    year_of_study: input.year_of_study ?? null,
    discipline: input.discipline?.trim() || null,
    program: input.program?.trim() || null,
    variant: input.variant?.trim() || null,
    active_template_id: activeTemplateId,
    start_academic_year: input.start_academic_year,
    start_term: input.start_term,
    current_academic_year: input.current_academic_year,
    current_term: input.current_term,
    onboarding_completed_at: input.onboarding_completed_at ?? null,
  };
};

const validationErrorMessage = (errors: Record<string, string>) =>
  `Invalid student profile input: ${Object.values(errors).join(" ")}`;

export async function loadStudentProfile(userId: string) {
  const { data, error } = await supabase
    .from("student_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as StudentProfileRow | null;
}

export async function upsertStudentProfile(userId: string, input: StudentProfileUpsertInput) {
  const validation = validateStudentProfileInput(input);
  if (!validation.valid) {
    throw new Error(validationErrorMessage(validation.errors));
  }

  const { data, error } = await supabase
    .from("student_profiles")
    .upsert(profilePayload(userId, input), { onConflict: "user_id" })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("student_profiles upsert returned no row");
  return data as StudentProfileRow;
}

export async function markOnboardingComplete(userId: string) {
  const { data, error } = await supabase
    .from("student_profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("student_profiles onboarding update returned no row");
  return data as StudentProfileRow;
}
