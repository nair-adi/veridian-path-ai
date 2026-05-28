-- Student Course Journey Overlay MVP

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.student_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  university text,
  program text,
  catalogue_course_code text,
  course_code text NOT NULL,
  course_name text,
  academic_year text,
  term text CHECK (term IS NULL OR term IN ('Fall', 'Winter', 'Spring', 'Summer')),
  course_status text CHECK (course_status IS NULL OR course_status IN ('Completed', 'Current', 'Planned', 'Exploring')),
  course_source text CHECK (course_source IS NULL OR course_source IN ('Required', 'Elective', 'Added by student')),
  selected_from_catalogue boolean NOT NULL DEFAULT false,
  course_input_id uuid REFERENCES public.course_inputs(id) ON DELETE SET NULL,
  latest_course_map_id uuid REFERENCES public.course_maps(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.student_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own student courses"
ON public.student_courses
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- PROTOTYPE-ONLY: allow anonymous demo access until authentication is wired up.
CREATE POLICY "DEMO ONLY public access student_courses"
ON public.student_courses
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE TRIGGER update_student_courses_updated_at
  BEFORE UPDATE ON public.student_courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE UNIQUE INDEX idx_student_courses_unique_mvp
ON public.student_courses (
  user_id,
  lower(coalesce(university, '')),
  lower(coalesce(program, '')),
  lower(course_code),
  coalesce(academic_year, ''),
  coalesce(term, '')
);

CREATE INDEX idx_student_courses_user_term
ON public.student_courses(user_id, academic_year, term);

CREATE INDEX idx_student_courses_latest_map
ON public.student_courses(latest_course_map_id);
