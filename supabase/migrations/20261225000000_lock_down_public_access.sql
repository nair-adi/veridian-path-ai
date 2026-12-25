-- Close the prototype's public access.
--
-- Earlier migrations let anyone holding the publishable key read, change and
-- delete every row. This removes those policies, so each row is reachable only
-- by the signed-in user who owns it. The app signs visitors in anonymously,
-- which gives them a real auth.uid() without asking for an email.
--
-- Rows saved by the old demo mode have made-up owner ids, so nobody can reach
-- them through the API after this runs. They are kept, not deleted.

DROP POLICY IF EXISTS "DEMO ONLY public access course_inputs" ON public.course_inputs;
DROP POLICY IF EXISTS "DEMO ONLY public access course_maps" ON public.course_maps;
DROP POLICY IF EXISTS "DEMO ONLY public access project_feedback" ON public.project_feedback;
DROP POLICY IF EXISTS "DEMO ONLY public access student_courses" ON public.student_courses;
DROP POLICY IF EXISTS "DEMO ONLY public access student_profiles" ON public.student_profiles;

-- The owner policies stay, but now apply to signed-in users only.
ALTER POLICY "Users can manage own course inputs" ON public.course_inputs TO authenticated;
ALTER POLICY "Users can manage own course maps" ON public.course_maps TO authenticated;
ALTER POLICY "Users can manage own project feedback" ON public.project_feedback TO authenticated;
ALTER POLICY "Users can manage own student courses" ON public.student_courses TO authenticated;
ALTER POLICY "Users can manage own student profile" ON public.student_profiles TO authenticated;

-- Second lock: signed-out requests have no rights on these tables at all.
-- Signed-in users get row access only (no TRUNCATE, which ignores RLS).
REVOKE ALL ON
  public.course_inputs,
  public.course_maps,
  public.project_feedback,
  public.student_courses,
  public.student_profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.course_inputs,
  public.course_maps,
  public.project_feedback,
  public.student_courses,
  public.student_profiles
TO authenticated;

-- Pin the trigger function's search path so it cannot be redirected.
ALTER FUNCTION public.update_updated_at_column() SET search_path = '';

-- The form limits text length in the browser, which an attacker can skip, so
-- the database enforces it too. NOT VALID leaves existing rows alone.
ALTER TABLE public.course_inputs
  ADD CONSTRAINT course_inputs_text_length CHECK (
    char_length(coalesce(university, '')) <= 200
    AND char_length(coalesce(program, '')) <= 200
    AND char_length(coalesce(course_code, '')) <= 50
    AND char_length(course_name) <= 200
    AND char_length(coalesce(course_description, '')) <= 5000
    AND char_length(coalesce(syllabus, '')) <= 20000
  ) NOT VALID;
