# Veridian Path Data Contract

This contract defines the boundaries between public facts, student-controlled journey state, generated evidence, and demo content in Veridian Path. It is intended to keep Course Mapper, Career Planner, Resume Builder, and future program-template features aligned as the product grows.

## Core Principles

- Veridian Path is privacy-first. Transcript or GPA upload is not required for the core product.
- Public catalogue facts do not prove that a student enrolled in, completed, or planned a course.
- Saved course maps are analysis and evidence, not transcript records.
- `student_courses` is the student-controlled course journey layer.
- Course evidence supports exploration toward pathways; it is not a guaranteed career match.
- Mock/demo content must not appear as real student journey evidence when real student-controlled data exists.

## Ownership Boundaries

### Public Catalogue Facts

Public catalogue facts come from official or manually verified catalogue sources. They can include course code, title, units, prerequisites, restrictions, descriptions, source URL, and source update metadata.

Catalogue facts are public course information. They must not be treated as student-specific status, transcript history, completion, enrollment, or intent.

### Program Templates

Program templates are suggested planning structures. They may represent typical requirements, term layouts, or pathway starting points, but they are not official advising records unless explicitly sourced and verified.

Program templates can help students explore plans, but the student must still control their personal journey choices.

### Student Profile And Preferences

Student profile/preferences include interests, goals, preferred pathways, constraints, and optional context the student chooses to share.

These values can guide suggestions, but they must not override explicit student journey state or official catalogue facts.

### `student_courses`

`student_courses` stores the student's explicit relationship to a course: status, academic year, term, source, catalogue selection flag, and links to saved Course Mapper evidence.

Only `student_courses` may display a course as `Completed`, `Current`, `Planned`, or `Exploring`. These statuses must not be inferred from catalogue selection, generated maps, saved maps, or mock content.

### `course_inputs`

`course_inputs` stores submitted single-course details used by Course Mapper. It represents what was analyzed, not necessarily an official catalogue record or a student journey record.

### `course_maps`

`course_maps` stores generated course intelligence: skills, roles, missing skills, projects, summaries, and next steps.

Course maps are evidence artifacts. They can support Career Planner and Resume Builder, but they do not prove transcript status or official registration.

### `project_feedback`

`project_feedback` stores student reactions to generated project ideas. It can help rank or personalize project suggestions, but it should not be treated as proof that a project was completed unless a separate completion signal is explicitly stored.

### Generated Resume Evidence

Generated resume bullets, stories, and project descriptions are drafts derived from course maps, project feedback, and student-selected evidence.

Generated resume evidence should remain editable and should not claim completion or official experience unless the student explicitly confirms it.

### Mock And Demo Data

Mock/demo data exists only to make the prototype understandable when no real student data exists.

When real `student_courses` rows exist, mock/demo course codes and evidence must not appear as if they belong to the student journey.

### Future Transcript Or Import Data

Future transcript/import data should be optional and clearly separated from student-added planning data. Transcript/GPA upload must not become required for the core course journey intelligence experience.

Imported transcript data should include source, consent, timestamp, and confidence metadata. It should not silently overwrite student-controlled journey rows.

## Canonical Student Journey Values

The canonical student journey database values live in `src/lib/constants/studentJourney.ts`.

- Terms: `Fall`, `Winter`, `Spring`, `Summer`
- Statuses: `Completed`, `Current`, `Planned`, `Exploring`
- Sources: `Required`, `Elective`, `Added by student`

These strings must remain aligned with the Supabase `student_courses` checks and UI select options.
