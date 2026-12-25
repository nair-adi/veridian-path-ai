<p align="center">
  <img src="docs/images/readme-banner.png" alt="Veridian Path: Turn courses into careers.">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Tailwind%20CSS-0F172A?logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-1C1C1C?logo=supabase&logoColor=3FCF8E" alt="Supabase">
</p>

# Veridian Path 🧭

You passed the course. Then someone asks what you can actually *do* with it, and your mind goes blank.
**Veridian Path turns your courses into a career roadmap.** Drop in your classes, see the skills
you've been building all along, and find out where they can take you.

*Started as a startup idea in ENGG 260 at the University of Alberta.*

## How it works

| 📚 | 🧩 | 🧭 | 🚀 |
|:---:|:---:|:---:|:---:|
| **Add your courses**, term by term, from first year to the ones you're still planning | **See the skills** hiding in each one, like SQL, testing or embedded systems | **Find your direction** in software, data, cybersecurity and more | **Get your next step**: the skills you're missing and a project to build |

Changed your mind about a course? Edit it, move it or remove it. Your roadmap updates with you.

<p align="center">
  <img src="docs/images/readme-screens.png" width="900" alt="A term with the skills in each course, the career areas they lead to, and what to do next">
</p>

## Why it's more than a course list

- 🗺️ **Your whole degree on one path.** Finished, current and planned terms, co-op included, in one timeline.
- 🔗 **Every match shows its work.** Each career area lists the exact courses and skills behind it.
- 🎯 **It tells you what's missing.** Heading for cybersecurity? You'll see gaps like networks and threat modeling.
- 🔮 **What if I took that elective?** Try one out and see which paths it could strengthen.
- ⚡ **A head start for UAlberta engineers.** Load the first-year or Software Co-op plan, then make it yours.
- 🔒 **No sign-up, no transcript, no GPA.** Open it and start. Your roadmap saves right in your browser.

## What's inside

| 🧭 Career Planner | 🧩 Course Mapper | 🧪 Demo pages |
|---|---|---|
| Build your roadmap term by term | Paste in a syllabus and get its skills | AI Advisor, with sample replies |
| See career areas and missing skills | Match one course against 15 roles | Resume Builder, with sample bullets |
| Get project ideas from your own courses | Add the course straight to your roadmap | Dashboard, with sample numbers |

## Tech stack

| Area | Tools |
|---|---|
| App | React, TypeScript, Vite, React Router |
| Design | Tailwind CSS, shadcn/ui, Lucide icons |
| Skill matching | Keyword rules written in TypeScript |
| Storage | Your browser, or Supabase with row level security |

```text
src/
├─ pages/               Career Planner, Course Mapper and the demo pages
├─ components/          Course Mapper pieces and shared UI
└─ lib/
   ├─ courseMapper/     Finds the skills, roles and gaps in a course
   ├─ studentCourses/   Saves and edits your roadmap
   ├─ studentProfile/   Your program, year and current term
   ├─ programTemplates/ UAlberta engineering course plans
   └─ catalogue/        UAlberta ECE course details
```

## Getting started

You'll need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/nair-adi/veridian-path-ai.git
cd veridian-path-ai
npm install
npm run dev
```

Open http://localhost:8080, head to **Career Planner**, and add your first course.

<details>
<summary>Save to your own Supabase project instead</summary>

1. Copy `.env.example` to `.env.local` and add your project URL and publishable key.
2. Apply everything in `supabase/migrations`.
3. Turn on anonymous sign-ins in Supabase Auth, and CAPTCHA protection if your site will be public.
4. Run `npm run doctor` to check that nobody can read your tables without signing in.

</details>

## Documentation

| Document | What's inside |
|---|---|
| 🌟 [Product direction](docs/VERIDIAN_PRODUCT_NORTH_STAR.md) | What Veridian Path is for, and where it's going |
| 🗂️ [Data rules](docs/VERIDIAN_DATA_CONTRACT.md) | What gets saved, and what counts as evidence |
| 🤖 [AI plans](docs/VERIDIAN_AI_MODES.md) | How real AI features should behave when they arrive |

## Made by

| Name | GitHub | LinkedIn |
|---|---|---|
| Aditya Nair | [@nair-adi](https://github.com/nair-adi) | [Connect](https://www.linkedin.com/in/aditya-nair-511770215/) |

Got an idea, or a course it gets wrong? [Tell me about it](https://github.com/nair-adi/veridian-path-ai/issues).

*Veridian Path is a student project, not an official University of Alberta tool.*
