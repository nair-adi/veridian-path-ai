-- Student Profile / First-Time Onboarding MVP

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.student_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  university text NOT NULL,
  faculty text NOT NULL,
  engineering_stage text NOT NULL CHECK (engineering_stage IN ('First Year', 'Discipline')),
  discipline text,
  program text,
  variant text,
  active_template_id text,
  start_academic_year text NOT NULL,
  start_term text NOT NULL CHECK (start_term IN ('Fall', 'Winter', 'Spring', 'Summer')),
  current_academic_year text NOT NULL,
  current_term text NOT NULL CHECK (current_term IN ('Fall', 'Winter', 'Spring', 'Summer')),
  onboarding_completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own student profile"
ON public.student_profiles
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- PROTOTYPE-ONLY: allow anonymous demo access until authentication is wired up.
CREATE POLICY "DEMO ONLY public access student_profiles"
ON public.student_profiles
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE TRIGGER update_student_profiles_updated_at
  BEFORE UPDATE ON public.student_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_student_profiles_active_template
ON public.student_profiles(active_template_id);
