# Veridian Path

**See where your courses can take you.**

Hi, I'm Aditya. I built Veridian Path because a course list doesn't tell you much about your career. This app takes the courses you're studying, shows the skills in each one, and connects them to careers you could work towards.

![Two terms of a sample roadmap. Each course shows the skills it builds, such as SQL, Java, and testing.](docs/images/roadmap.png)

## The part I'm most proud of: the roadmap

1. **Add your courses.** Lay them out term by term, from the ones you've finished to the ones you're planning.
2. **See your skills.** Add a course's topics, and the app picks out the skills it builds.
3. **Find your direction.** Your skills are matched to career areas such as software, data, and cybersecurity.
4. **Know what's next.** Each area shows which courses support it, which skills are missing, and what project could help.

![Career areas matched to the sample roadmap, with the courses behind each one and the skills still missing.](docs/images/careers.png)

*These screenshots come from the app, using a sample student.*

## What's real and what's a demo

This is a prototype, so here's exactly where things stand:

- **Career Planner** works. This is the roadmap above.
- **Course Mapper** works. Give it one course and it suggests skills, roles, and project ideas.
- **AI Advisor** and **Resume Builder** are design demos. Their replies are pre-written.
- **Dashboard** shows sample numbers.

There's no AI model behind the app yet. The skill and career matches come from keyword rules I can explain, so treat them as ideas to explore, not career advice.

## How it started

Veridian Path began as a startup idea in ENGG 260 at the University of Alberta. Students often struggle to explain how their classes connect to a job, and I wanted to make that easier to see.

The app suggests courses for two paths so far: the engineering qualifying year and the Computer Engineering Software Co-op program. They come from the university's public calendar. This is a student project, not an official university tool, so check your real plan with an advisor.

## Your information stays yours

- What you enter stays in your own browser unless you connect a database.
- The app never asks for your transcript or grades.
- If you do connect a database, its rules let each person see only their own data.

An early version had database rules that were far too open. I've since [closed that gap](supabase/migrations/20261225000000_lock_down_public_access.sql), and a built-in check looks for it coming back.

## Try it yourself

You'll need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
git clone https://github.com/nair-adi/veridian-path-ai.git
cd veridian-path-ai
npm install
npm run dev
```

Then open http://localhost:8080 and choose **Career Planner**. That's all the setup you need.

<details>
<summary><strong>For developers</strong></summary>

**Built with** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, and optional Supabase storage.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app on your computer |
| `npm run build` | Makes a production build |
| `npm run lint` | Checks code style |
| `npm run doctor` | Checks the course data and database access rules |

**To use your own Supabase database:**

1. Copy `.env.example` to `.env.local` and add your project URL and publishable key.
2. Apply everything in `supabase/migrations`.
3. Turn on anonymous sign-ins in Supabase Auth. Add CAPTCHA protection if the site will be public.
4. Run `npm run doctor` to confirm that signed-out visitors are refused.

**Design notes:** [product direction](docs/VERIDIAN_PRODUCT_NORTH_STAR.md), [data rules](docs/VERIDIAN_DATA_CONTRACT.md), [planned AI features](docs/VERIDIAN_AI_MODES.md), and [project context](docs/VERIDIAN_CONTEXT_CAPSULE.md).

</details>

## Say hello

Have an idea, or found something broken? [Open an issue](https://github.com/nair-adi/veridian-path-ai/issues). If it's a security problem, please leave out the details and I'll arrange a private way to share them.
