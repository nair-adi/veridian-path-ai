# Veridian Path Product North Star

This document is the product source of truth for future Veridian Path work. For implementation boundaries, read it alongside `docs/VERIDIAN_DATA_CONTRACT.md` and `docs/VERIDIAN_AI_MODES.md`.

## Core Vision

Veridian Path helps students turn their academic course journey into a flexible career roadmap.

The product helps students understand what skills their courses build, what career pathways their journey supports, what skills are missing, what projects they should build, what electives or courses could strengthen their path, and how to turn course and project evidence into resume and interview proof.

## What Veridian Path Is

Veridian is a privacy-first academic journey intelligence product. It starts from the student's self-declared course journey and saved course evidence, then helps them explore pathways, gaps, projects, electives, and career narratives.

Veridian trusts the student's editable journey. It uses official public facts and program templates as planning context, not as proof of enrollment or completion.

## What Veridian Path Is Not

Veridian is not an official transcript, GPA tool, academic advising replacement, degree audit, registration system, job-search tracker, or guaranteed career-match engine.

Veridian is not a clone of career-ops or the University of Alberta Engineering Plan Visualizer. It can learn from their patterns, but its product focus is course journey intelligence.

## Target Users

- Undergraduate students exploring how courses connect to skills, projects, resumes, and career pathways.
- Students who want guidance without uploading a transcript or GPA.
- First-year Engineering students who may not know their discipline yet.
- Discipline students planning electives, projects, co-op positioning, or pathway pivots.
- Future advisors, mentors, or coaches who need a student-controlled planning view.

## Core Product Promise

Veridian should make a student's academic path feel understandable, editable, and useful for career exploration.

It should answer:

- What am I learning?
- What pathways does this evidence support?
- What evidence is weak or missing?
- What should I build next?
- What courses or electives could strengthen my direction?
- How do I explain my course and project evidence in resumes or interviews?

## Privacy-First Principles

- No transcript upload is required for the core product.
- No GPA is required for the core product.
- Student-declared journey data is valid planning input.
- Future transcript or import features must be optional, consent-based, and separate from student-controlled planning data.
- Imported records must not silently overwrite `student_courses`.

## Transcript And GPA Policy

Catalogue selection, program templates, saved course maps, and generated AI output must never be treated as transcript proof.

Only a future explicit transcript/import layer may represent imported academic records, and even then it should be clearly labeled by source, consent, timestamp, and confidence. The default Veridian experience must work without transcript or GPA data.

## Data Boundaries

Program templates are suggested starting points. They can help generate a preview, but they are not official student records and do not create `student_courses` without explicit confirmation.

`student_profiles` stores onboarding and profile choices: university, faculty, stage, program, variant, term context, and active template context. It is profile state, not course status.

`student_courses` is the student-controlled editable journey. It is the only layer that may display a course as `Completed`, `Current`, `Planned`, or `Exploring`.

`course_maps` are generated course intelligence and evidence. They can support pathway signals, projects, resumes, and interviews, but they do not prove course completion, enrollment, or official registration.

## Course Mapper Purpose

Course Mapper analyzes one course at a time. It helps students see skills, roles, missing skills, project ideas, next steps, and resume bullet drafts.

Selecting a catalogue course fills public facts only. Generating or saving a course map does not imply the student completed, is taking, or plans to take that course.

## Career Planner Purpose

Career Planner turns explicitly added `student_courses` and linked course map evidence into a planning view. It should group the journey, show cautious pathway signals, surface missing skills, suggest projects, and eventually recommend electives or courses.

When real `student_courses` exist, mock/demo content must not appear as the student's real journey evidence.

## AI Behavior Rules

Veridian AI must be evidence-first. It should use saved course evidence, explicit student journey rows, and verified public facts.

Core AI/product principles:

- Use evidence-based filtering: recommendations should be tied to explicit journey rows, saved maps, confirmed project evidence, or verified public facts.
- Use skill clustering: group course evidence into meaningful skill areas and pathway signals instead of treating every skill as equal.
- Do not invent catalogue facts.
- Do not infer `Completed`, `Current`, `Planned`, or `Exploring` from catalogue selection, templates, saved maps, or mock data.
- Do not claim guaranteed job readiness or guaranteed career fit.
- Use cautious language such as emerging, foundation, developing, strong, weak, planning-only, and needs confirmation.
- If evidence is weak, say it is weak.
- Resume and interview outputs are drafts until the student confirms the underlying evidence.

## UAlberta Sources And Planning Tools

The University of Alberta Calendar is an official source for public program and course facts. Veridian may store source URLs, labels, catoids, poids, and confidence metadata for attribution.

The Engineering Plan Visualizer is a planning reference, not something Veridian replaces or clones. Veridian's own program templates should remain suggested starting points and should not be presented as official degree audits.

## Career-Ops Inspiration Boundary

career-ops inspires Veridian's operating-system patterns: data contracts, canonical states, integrity checks, dedupe/merge discipline, prompt/mode separation, and doctor-style health checks.

Veridian should not become a job-search CRM. Role gap analysis can learn from CV-vs-job reasoning, but it should remain grounded in course journey evidence, projects, skills, and planning guidance.

## Near-Term Roadmap Priorities

- Keep `student_profiles` and onboarding separate from confirmed journey rows.
- Build first-time onboarding that creates a suggested preview before writing `student_courses`.
- Expand manually verified program template course rows without scraping or inventing facts.
- Improve Career Planner around pathway signals, project recommendations, electives, and evidence gaps.
- Strengthen Resume Builder and interview story generation from confirmed course/project evidence.
- Keep doctor checks and source-of-truth docs current as the product grows.

## Non-Negotiable Product Rules

- Do not require transcript upload.
- Do not require GPA.
- Do not infer student course status from catalogue selection, program templates, saved course maps, or generated AI output.
- Do not create `student_courses` unless the student explicitly confirms or adds journey data.
- Do not silently overwrite manual journey edits.
- Do not treat program templates as official student records.
- Do not treat course maps as completion proof.
- Do not use mock/demo courses as real student evidence when real journey data exists.
- Do not claim guaranteed job readiness, admission outcomes, degree completion, or career placement.
- Keep Veridian focused on course journey intelligence, evidence, planning, and student agency.
