# Veridian Path

Veridian Path helps students turn their academic course journey into a flexible career roadmap. It connects courses, skills, pathway signals, missing skills, projects, electives, resume evidence, and interview evidence without requiring transcript or GPA upload for the core product.

## Tech Stack

- Vite
- React
- TypeScript
- shadcn-ui
- Tailwind CSS
- Supabase

## Local Setup

```sh
npm install
npm run dev
npm run build
npm run doctor
```

## Key Docs

- [Veridian Context Capsule](docs/VERIDIAN_CONTEXT_CAPSULE.md)
- [Product North Star](docs/VERIDIAN_PRODUCT_NORTH_STAR.md)
- [Data Contract](docs/VERIDIAN_DATA_CONTRACT.md)
- [AI Modes](docs/VERIDIAN_AI_MODES.md)

## Architecture Snapshot

- **Course Mapper** analyzes a single course and saves evidence-rich course maps.
- **Career Planner** reads the editable student journey and shows cautious pathway signals, missing skills, and project ideas.
- **student_courses** stores student-controlled journey rows. It is not an official transcript.
- **student_profiles** stores onboarding/profile context and active template context.
- **programTemplates** stores suggested program-template metadata and verified source references.
- **Doctor checks** run with `npm run doctor` to catch common data-contract, source-registry, Supabase, and mock-leakage issues.

## Privacy Position

Veridian Path is privacy-first. Transcript and GPA upload are not required for the core product. The student journey is self-declared and editable, and program templates are suggested starting points rather than official student records.
