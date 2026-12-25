-- Defined first because the triggers below need it on a fresh database.
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- course_inputs
CREATE TABLE public.course_inputs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  university text,
  program text,
  year_of_study integer,
  course_code text,
  course_name text NOT NULL,
  course_description text,
  syllabus text,
  career_interests text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.course_inputs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own course inputs" ON public.course_inputs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_course_inputs_updated_at
  BEFORE UPDATE ON public.course_inputs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- course_maps
CREATE TABLE public.course_maps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_input_id uuid REFERENCES public.course_inputs(id) ON DELETE CASCADE,
  summary text,
  skills text[] DEFAULT '{}',
  roles jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_skills text[] DEFAULT '{}',
  next_steps text[] DEFAULT '{}',
  generator_version text NOT NULL DEFAULT 'mock-v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.course_maps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own course maps" ON public.course_maps
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_course_maps_updated_at
  BEFORE UPDATE ON public.course_maps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_course_maps_user_created ON public.course_maps(user_id, created_at DESC);

-- project_feedback
CREATE TABLE public.project_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_map_id uuid NOT NULL REFERENCES public.course_maps(id) ON DELETE CASCADE,
  role text NOT NULL,
  project_title text NOT NULL,
  feedback text NOT NULL CHECK (feedback IN ('interested','not_interested','completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_map_id, role, project_title)
);
ALTER TABLE public.project_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own project feedback" ON public.project_feedback
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_project_feedback_updated_at
  BEFORE UPDATE ON public.project_feedback
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
