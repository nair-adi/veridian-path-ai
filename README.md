# Veridian Path

A roadmap builder for university students. Add your courses term by term, and it shows the skills each one builds, the careers those skills connect to, and what to work on next.

Veridian Path started in ENGG 260 at the University of Alberta. It is a working prototype, not a finished product, and it is not affiliated with or endorsed by the university.

## What works

| Page | What it does | State |
| --- | --- | --- |
| **Career Planner** | Builds an editable, term-by-term roadmap from your courses, with skills, career directions, and missing skills | Working |
| **Course Mapper** | Turns one course into skills, matching roles, skill gaps, and project ideas, using keyword rules | Working |
| **AI Advisor** | Shows what a career chat could look like | Design demo, scripted replies |
| **Resume Builder** | Shows how coursework could become resume points | Design demo, fixed template |
| **Dashboard** | Overview page | Sample numbers |

No AI model is called anywhere in the app. Program templates come from the public University of Alberta calendar and are starting points, not official records.

## Run it

You need Node.js 20.19 or later (or 22.12 or later).

```sh
npm install
npm run dev
```

Open http://localhost:8080. There is nothing else to set up: without a database, everything you enter stays in your browser.

### Use your own Supabase project (optional)

1. Copy `.env.example` to `.env.local` and add your project URL and publishable key.
2. Apply everything in `supabase/migrations`.
3. In Supabase Auth settings, turn on anonymous sign-ins. Turn on CAPTCHA protection too if the site will be public.
4. Run `npm run doctor`. It checks that signed-out visitors are refused by every student table.

## Security and privacy

- **Row level security:** each row belongs to one signed-in user, and the database refuses everyone else. An early prototype had open demo policies. The [lockdown migration](supabase/migrations/20261225000000_lock_down_public_access.sql) removes them.
- **No keys in the code:** database settings come from the environment, and `.env` files are ignored by git.
- **Content Security Policy:** production pages only run the app's own scripts and only connect to Supabase.
- **Input limits:** Course Mapper text is limited in the form and again in the database.
- **No transcripts or grades:** the app never asks for either.

Found a security problem? Please [open an issue](https://github.com/nair-adi/veridian-path-ai/issues) without the details, and I'll arrange a private way to share them.

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, and Supabase.

`npm run build` makes a production build, `npm run lint` checks the code, and `npm run doctor` checks the data rules, program templates, and database access rules.

## More detail

- [Product direction](docs/VERIDIAN_PRODUCT_NORTH_STAR.md)
- [Data contract](docs/VERIDIAN_DATA_CONTRACT.md)
- [AI modes](docs/VERIDIAN_AI_MODES.md) (planned, not connected)
- [Project context](docs/VERIDIAN_CONTEXT_CAPSULE.md)
