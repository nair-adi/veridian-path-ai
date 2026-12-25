# Veridian Context Capsule

## Purpose Of This File

This file is a fast onboarding capsule for future ChatGPT, Codex, and other LLM sessions working on Veridian Path. Read it before making product, architecture, data, or AI behavior decisions.

This file does not replace the companion source-of-truth docs:

- `docs/VERIDIAN_PRODUCT_NORTH_STAR.md`: product philosophy and constitution.
- `docs/VERIDIAN_DATA_CONTRACT.md`: data ownership, boundaries, and truth layers.
- `docs/VERIDIAN_AI_MODES.md`: AI modes, output contracts, and behavior rules.
- `scripts/veridian-doctor.mjs`: local health checker for important project invariants.

Use this capsule as the operational handoff: what exists, what matters, what not to break, and what to read next.

## Product Core

Veridian Path helps students turn their academic course journey into a flexible career roadmap.

The product connects:

- courses
- skills
- pathway signals
- missing skills
- project ideas
- electives/courses that could strengthen a path
- resume evidence
- interview evidence

The core experience should help a student understand what their course journey is teaching them, what career directions it may support, what evidence is weak, what projects to build next, and how to explain their evidence credibly.

## What Veridian Is Not

Veridian is not:

- an official transcript system
- a GPA analyzer
- an academic advising replacement
- an official degree audit
- a clone of the UAlberta Engineering Plan Visualizer
- a clone of career-ops
- a generic resume generator
- a job-search automation CRM
- a guaranteed career-readiness or job-match engine

Veridian can learn from planning tools and operating-system-style repos, but its focus is course journey intelligence.

## Privacy And Trust Position

- No transcript upload is required.
- No GPA is required.
- Trust the student's self-declared journey as valid planning input.
- Future transcript/import features must be optional, consent-based, and clearly separated from student-controlled planning data.
- Imported records must not silently overwrite the student's editable journey.
- The product should remain useful even if a student never uploads official academic records.

## Core Data Philosophy

`student_profiles` stores onboarding/profile context: university, faculty, Engineering stage, program/variant if known, term context, and active template context. It is profile state, not course status.

`student_courses` stores the student-controlled editable journey. This is the only layer that can display a course as `Completed`, `Current`, `Planned`, or `Exploring`.

`course_inputs` stores submitted/analyzed single-course details for Course Mapper. These are inputs to analysis, not official records and not journey status.

`course_maps` stores generated evidence/intelligence: skills, roles, missing skills, project ideas, next steps, and resume bullet drafts. Course maps are evidence artifacts, not completion proof.

`project_feedback` stores student reactions to generated project suggestions. Feedback can guide recommendations, but it is not proof that a project was completed unless a separate confirmed completion layer exists.

`programTemplates` stores local suggested program/template metadata and eventually manually verified course rows. Templates are planning scaffolds, not official student records.

`engineeringSourceRegistry` stores official UAlberta Engineering source URLs and metadata. It is source attribution, not extracted course sequence truth.

## Current Implemented Architecture

- Course Mapper exists and can generate/save course maps.
- Catalogue foundation exists under `src/lib/catalogue`.
- Catalogue selection fills public course facts only.
- `student_courses` is stored in the browser or in Supabase, and powers confirmed/editable journey rows.
- Course Mapper can explicitly add a course map to `student_courses` through an opt-in journey flow.
- Career Planner reads `student_courses` as the real journey source.
- Career Planner can edit and remove `student_courses` rows.
- Career Planner attaches saved Course Mapper evidence by linked map ID, normalized course code, or normalized course name where appropriate.
- Program template foundation exists under `src/lib/programTemplates`.
- Program templates are currently metadata-first; course rows remain empty until manually verified.
- UAlberta Engineering source registry exists with 47 source rows.
- Program Templates preview exists in Career Planner as read-only.
- `student_profiles` migration and storage helper foundation exists.
- AI contracts exist under `src/lib/ai/contracts`.
- Doctor script exists at `scripts/veridian-doctor.mjs` and validates core health checks, source registry shape, migrations, constants, catalogue seed, database access rules, and, when Supabase is configured, that signed-out visitors are refused.
- Storage has two modes. With no Supabase settings, data stays in the browser (`src/lib/localStore.ts`). With them, `getActiveUserId()` signs the visitor in anonymously and row level security limits them to their own rows.
- Supabase settings come from `.env.local`. Never hardcode a project URL or key.

## Important Current Files

- `docs/VERIDIAN_PRODUCT_NORTH_STAR.md`
- `docs/VERIDIAN_DATA_CONTRACT.md`
- `docs/VERIDIAN_AI_MODES.md`
- `docs/VERIDIAN_CONTEXT_CAPSULE.md`
- `scripts/veridian-doctor.mjs`
- `src/lib/studentCourses/`
- `src/lib/studentProfile/`
- `src/lib/programTemplates/`
- `src/lib/ai/contracts/`
- `src/lib/constants/studentJourney.ts`
- `src/pages/CourseMapper.tsx`
- `src/pages/CareerPlanner.tsx`
- `src/components/course-mapper/`

## AI Behavior Rules

- Do not infer `Completed`, `Current`, or `Planned` from catalogue selection, program templates, or saved maps.
- Do not infer student course status from public facts.
- Do not claim guaranteed job readiness.
- Do not claim guaranteed career match.
- Do not invent catalogue facts, program facts, requirements, or course sequences.
- Do not use mock/demo data as real student evidence when real `student_courses` rows exist.
- Weak evidence must be named as weak.
- Use cautious language: emerging, foundation, developing, strong.
- Resume and interview outputs are drafts until the student confirms the evidence.
- AI recommendations must stay anchored to explicit journey rows, saved evidence, project feedback, confirmed projects, resume evidence, or verified source metadata.

## Evidence-Based Filtering

Recommendations should be based on actual evidence from:

- `student_courses`
- linked or conservatively matched `course_maps`
- `project_feedback`
- future confirmed project evidence
- future resume evidence
- verified catalogue/program/template facts

If evidence is missing, weak, or only loosely related, the UI/AI should hide the recommendation, soften it, or label it clearly. Do not overclaim from isolated keywords.

Evidence filtering should prefer:

- linked IDs over fuzzy matching
- exact course codes over names
- confirmed journey rows over mock/demo data
- explicit student choices over inferred intent
- verified source facts over generated guesses

## Skill Clustering

Skills should be grouped into meaningful clusters before producing pathway signals or project recommendations. Useful clusters include:

- Software & Programming
- Hardware & Circuits
- Systems & Networking
- Data & Analytics
- Security
- Design/Product
- Research/Human Behavior
- Professional Communication

Career signals should come from combinations of clusters, not isolated keywords. For example, a stronger software systems signal may require programming, systems/debugging, and project evidence; a product signal may combine programming, design/product, communication, and human behavior evidence.

Skill clustering should support evidence-based filtering by explaining why a pathway is emerging, developing, strong, or weak.

## Program Template Philosophy

Program templates are suggested starting points.

They are not official student records, transcripts, advising decisions, or degree audits. They should not create `student_courses` until the student explicitly confirms a preview or adds rows themselves.

Course rows must be manually verified before powering journey previews. Do not scrape, infer, or invent course sequences.

The UAlberta Calendar is an official source for public program/course facts and source attribution. The Engineering Plan Visualizer may inspire understanding of planning flows, but Veridian should not clone or replace it.

First-year Engineering students should not be forced to choose a discipline. Discipline changes later should be treated as a major profile change, not a casual filter.

## Career-Ops Inspiration Boundary

career-ops inspired operating-system patterns, not product scope.

Useful patterns to adapt:

- data contracts
- doctor checks
- mode/contract separation
- evidence/story-bank thinking
- dedupe/merge discipline
- batch/evaluation discipline
- role requirement vs evidence reasoning

Do not turn Veridian into a job-search automation clone. The relevant adaptation is evidence-vs-requirement reasoning: compare course journey evidence and project evidence against role requirements, then identify supported skills, missing skills, weak evidence areas, projects to build, electives to consider, and resume/interview evidence to strengthen.

## Current Roadmap Direction

This roadmap is changeable, but it reflects current likely direction:

- First-time onboarding/profile UI.
- Template preview/use flow that creates a suggested journey preview before any write.
- Verified program-template course row extraction.
- Role Requirement / Target Role Gap Analyzer.
- Project Evidence Bank.
- Resume Evidence Builder.
- Elective Advisor.
- Journey report/export.
- Stronger doctor checks as new critical data layers are added.

## Near-Term Safest Next Tasks

- Read `docs/VERIDIAN_PRODUCT_NORTH_STAR.md` before major product planning.
- Read `docs/VERIDIAN_DATA_CONTRACT.md` before changing data boundaries.
- Read `docs/VERIDIAN_AI_MODES.md` before changing AI outputs.
- Run `npm run doctor` before and after structural changes.
- Keep UI changes isolated and small.
- Avoid automatic journey creation until a confirmation flow exists.
- Add doctor checks when new critical data layers are added.
- Prefer local typed foundations before connecting UI or Supabase writes.
- Preserve explicit `userId` parameters in storage helpers; resolve identity at page level with `getActiveUserId()`, not inside storage helpers.
- Never add a policy that gives `anon` access or uses `USING (true)` on a student table.

## Non-Negotiable Product Rules

- No transcript/GPA requirement.
- No fake official status.
- No silent overwriting of student journey.
- No mock leakage into real mode.
- No overclaiming career readiness.
- No unverified course sequence seeding.
- No automatic `student_courses` creation from templates, catalogue selection, or saved maps.
- No treating `course_maps` as completion proof.
- No treating program templates as official student records.
- No replacing academic advising or official degree audits.

## Standard Future Session Onboarding Prompt

Use this prompt when starting a new ChatGPT/Codex session on Veridian:

```text
You are helping with Veridian Path. Before giving advice or editing code, read:
- docs/VERIDIAN_CONTEXT_CAPSULE.md
- docs/VERIDIAN_PRODUCT_NORTH_STAR.md
- docs/VERIDIAN_DATA_CONTRACT.md
- docs/VERIDIAN_AI_MODES.md
- scripts/veridian-doctor.mjs

Treat student_courses as the student-controlled journey layer. Treat student_profiles as onboarding/profile context. Treat course_maps as evidence/intelligence, not completion proof. Do not infer Completed/Current/Planned from catalogue selection, templates, or saved maps. Do not require transcript or GPA upload. Do not create student_courses unless the student explicitly confirms. Run npm run doctor after structural changes.
```
