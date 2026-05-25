-- Ensure updated_at trigger function exists (idempotent)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- PROTOTYPE-ONLY: allow anonymous demo access to Course Mapper tables.
-- TODO: remove these policies once authentication is wired up.
DROP POLICY IF EXISTS "DEMO ONLY public access course_inputs" ON public.course_inputs;
CREATE POLICY "DEMO ONLY public access course_inputs"
ON public.course_inputs FOR ALL
TO anon, authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "DEMO ONLY public access course_maps" ON public.course_maps;
CREATE POLICY "DEMO ONLY public access course_maps"
ON public.course_maps FOR ALL
TO anon, authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "DEMO ONLY public access project_feedback" ON public.project_feedback;
CREATE POLICY "DEMO ONLY public access project_feedback"
ON public.project_feedback FOR ALL
TO anon, authenticated
USING (true) WITH CHECK (true);

-- Ensure unique constraint for project_feedback upsert key
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'project_feedback_unique_key'
  ) THEN
    ALTER TABLE public.project_feedback
      ADD CONSTRAINT project_feedback_unique_key
      UNIQUE (user_id, course_map_id, role, project_title);
  END IF;
END $$;