-- Add student-facing year of study while preserving engineering_stage compatibility.

ALTER TABLE public.student_profiles
ADD COLUMN IF NOT EXISTS year_of_study text;

ALTER TABLE public.student_profiles
DROP CONSTRAINT IF EXISTS student_profiles_year_of_study_check;

ALTER TABLE public.student_profiles
ADD CONSTRAINT student_profiles_year_of_study_check
CHECK (
  year_of_study IS NULL OR year_of_study IN (
    'First Year',
    'Second Year',
    'Third Year',
    'Fourth Year',
    'Fifth Year'
  )
);

UPDATE public.student_profiles
SET year_of_study = CASE
  WHEN engineering_stage = 'First Year' THEN 'First Year'
  WHEN engineering_stage = 'Discipline' THEN 'Second Year'
  ELSE year_of_study
END
WHERE year_of_study IS NULL;
