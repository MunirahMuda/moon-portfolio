# Moon Portfolio

My personal portfolio: a night sky that deepens as you scroll, with parallax stars, stacking project cards, scroll-reactive marquees and a "maybes" guestbook where visitors leave notes as stars in a constellation.

**Live:** [moonportfolio-one.vercel.app](https://moonportfolio-one.vercel.app)

Built with React 19, TypeScript, Motion and Vite, with Supabase for the guestbook. There's no UI component library: every component and style is hand-written.

## Run it locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and anon key (optional)
npm run dev                  # http://localhost:5173/moon-portfolio/
```

Without the Supabase variables, the site still runs and the guestbook shows an "opens soon" note.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build and publish to GitHub Pages |

## How it's built

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the tech stack, folder structure, how each scroll effect works, the Supabase setup and common changes.
