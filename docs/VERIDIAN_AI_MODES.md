# Veridian AI Modes

Veridian's AI modes define how course, journey, project, resume, elective, program, and role-gap intelligence should be produced. These modes are contracts for future AI features; they do not replace the data contract or student-controlled journey state.

## Shared Rules

- Use evidence-first reasoning.
- Do not invent catalogue facts.
- Do not infer course completion from catalogue selection.
- Do not infer course status from saved course maps.
- Treat `student_courses` as the student-controlled journey source.
- Do not claim job readiness or a guaranteed career match.
- Use cautious signal language: emerging, foundation, developing, strong.
- If evidence is weak, say it is weak.
- Mock/demo data must not leak into real journey analysis.
- Transcript/GPA upload is not required for the core product.
- Program templates are suggested starting points, not official truth.

## Course Map Mode

Input: one course, optional syllabus, and optional career interests.

Output: course summary, skills, related career roles, missing skills, project ideas, next steps, and resume bullet drafts.

Safety boundary: this mode analyzes a single course. It must not claim the student completed, enrolled in, or officially registered for the course.

## Journey Analysis Mode

Input: `student_courses` rows and linked `course_maps`.

Output: pathway signals, course-combination evidence, gaps, next courses, and project recommendations.

Safety boundary: this mode must use only explicitly added journey courses and linked/matched evidence. It must not use fallback mock courses as real student evidence.

## Project Evidence Mode

Input: course evidence and a target pathway or skill gap.

Output: project ideas, artifact type, skills proven, resume value, interview value, and caution notes.

Safety boundary: project ideas are suggestions. They do not prove completion until the student explicitly records completion evidence.

## Resume Evidence Mode

Input: completed or student-confirmed courses, projects, and evidence.

Output: resume bullets and explanations of what evidence supports each claim.

Safety boundary: resume bullets should remain editable drafts and should not claim work the student has not confirmed.

## Elective Advisor Mode

Input: current journey, target pathway, and available electives.

Output: elective recommendations with reasoning, missing-skill impact, and evidence limitations.

Safety boundary: elective recommendations are planning guidance, not official academic advising.

## Program Template Review Mode

Input: program template courses.

Output: required/elective structure, possible pathway branches, and career relevance notes.

Safety boundary: program templates are starting points and must not be presented as official requirements unless verified from an official source.

## Role Requirement / Target Role Gap Analysis Mode

Input: target role, optional pasted job descriptions, student journey evidence, and course maps.

Output: extracted role requirements, supported skills, missing skills, weak evidence areas, recommended projects, recommended electives/courses, resume evidence to build, and cautious fit language.

Safety boundary: this mode learns from CV-vs-role reasoning without turning Veridian into a job-search tracker. It should describe exploratory fit signals, not readiness or guaranteed role match.
