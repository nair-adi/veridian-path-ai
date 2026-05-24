
# Course Mapper MVP — Implementation Plan

A new self-contained feature added alongside the existing Veridian Path app. No existing pages, components, styles, or routes are removed or restyled.

## 1. Files / components to modify

- `src/App.tsx` — add ONE new route: `/course-mapper` → `<CourseMapper />`. No other routes touched.
- `src/pages/Dashboard.tsx` — add a single new link/card "Course Mapper" pointing to `/course-mapper`. Existing cards and layout unchanged.
- (Optional, minimal) `src/pages/Index.tsx` — add Course Mapper to the existing feature list if a list already exists. Skip if it requires layout changes.

No edits to `AIChat.tsx`, `ResumeBuilder.tsx`, `CareerPlanner.tsx`, `index.css`, `tailwind.config.ts`, or any shared component.

## 2. New files / components to create

```
src/pages/CourseMapper.tsx              # main page (form + results + history)
src/components/course-mapper/
  CourseInputForm.tsx                   # form for course/syllabus inputs
  CourseMapResult.tsx                   # renders the generated map
  SignalBadge.tsx                       # Strong/Moderate/Early/Weak label
  RoleCard.tsx                          # one career role block
  ProjectFeedbackButtons.tsx            # Interested / Not Interested / Completed
  RecentMapsList.tsx                    # loads recent maps for the user
src/lib/courseMapper/
  mockGenerator.ts                      # deterministic mock map generator
  types.ts                              # TS types for inputs + generated map
  storage.ts                            # Supabase read/write helpers
```

Reuses existing shadcn primitives (Card, Input, Textarea, Button, Select, Badge) and existing design tokens — no new colors or fonts.

## 3. Supabase tables to create (via migration)

All tables: `id uuid pk`, `user_id uuid not null` (nullable allowed only if anonymous use is needed — plan assumes existing auth), `created_at`, `updated_at`, RLS enabled with `auth.uid() = user_id` policies for ALL commands.

**`course_inputs`**
- university, program, year_of_study (int)
- course_code, course_name, course_description, syllabus
- career_interests (text[])

**`course_maps`**
- course_input_id (uuid, references course_inputs)
- summary (text)
- skills (text[])
- roles (jsonb) — array of `{ role, signal, why, mini_projects[], resume_bullets[] }`
- missing_skills (text[])
- next_steps (text[])
- generator_version (text, e.g. `"mock-v1"`)

**`project_feedback`**
- course_map_id (uuid, references course_maps)
- role (text), project_title (text)
- feedback (text, check in `'interested' | 'not_interested' | 'completed'`)
- unique (user_id, course_map_id, role, project_title)

RLS: each table has a single `Users can manage own X` policy (`auth.uid() = user_id`). `update_updated_at_column` trigger reused for tables with `updated_at`.

No changes to existing `profiles`, `career_plans`, `resume_items`, `chat_messages` tables.

## 4. Course Mapper flow

```text
[CourseMapper page]
  ├── If not signed in → redirect to /auth (existing page)
  ├── CourseInputForm
  │     └── Submit
  │           1. validate with zod
  │           2. insert into course_inputs → returns input_id
  │           3. call mockGenerator(input) → CourseMap object
  │           4. insert into course_maps with input_id
  │           5. setState(result) and prepend to RecentMapsList
  ├── CourseMapResult
  │     ├── Summary
  │     ├── Skills gained (badges)
  │     ├── RoleCard per role
  │     │     ├── SignalBadge (Strong/Moderate/Early/Weak)
  │     │     ├── Why this course → this role
  │     │     ├── Suggested mini-projects
  │     │     │     └── ProjectFeedbackButtons → upsert project_feedback
  │     │     └── Resume bullet examples
  │     └── Missing skills / next steps
  └── RecentMapsList
        └── select last 10 course_maps for user, click to reopen
```

`mockGenerator.ts` is deterministic: derives skills from keywords in syllabus/description, picks 3–4 roles from a curated catalog, assigns a signal label by keyword overlap score, and templates mini-projects + resume bullets using the course name. No network call, no API key.

## 5. How existing frontend is preserved

- No existing file is rewritten; the only edits are additive (1 route in `App.tsx`, 1 link in `Dashboard.tsx`).
- No changes to global CSS, Tailwind config, theme tokens, or shared components.
- AI Chat, Resume Builder, Career Planner, Landing, Auth pages untouched.
- New page uses the same design tokens (`bg-card`, `text-foreground`, `border`, etc.) so it matches the current look without redesigning anything.

## 6. Risks / conflicts

- **Auth dependency**: Course Mapper requires the existing Supabase auth so RLS works. If a visitor isn't signed in, we redirect to `/auth` — no anonymous saving in Phase 1.
- **Mock realism**: Generator output must look credible; we'll seed a small curated role catalog (~12 roles) with keyword maps so results don't feel random.
- **Schema drift later**: When Phase 2 swaps the mock for a real LLM, the `course_maps.roles` JSON shape must stay stable. Locking the shape now in `types.ts` and `generator_version` column mitigates this.
- **Dashboard layout**: Adding the new card must respect existing grid; if the dashboard uses a fixed column count, the new card slots in without restyling.
- **Types file**: `src/integrations/supabase/types.ts` regenerates automatically after migration — no manual edit needed.

### Out of scope (per constraints)
Gemini/LLM calls, API keys, student ID login, payments, admin dashboard, Coursera/Udemy integrations, chatbot/resume rewrites.
