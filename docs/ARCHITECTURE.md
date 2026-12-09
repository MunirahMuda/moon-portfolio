# Moon Portfolio: Tech, Code and Structure

A one-page personal portfolio built around a night-sky theme. As you scroll, the sky darkens, the stars drift at different depths, text and cards animate in, visitors can leave their "maybes" as stars in a constellation, and a moon rises over a city skyline at the end.

- **Live:** [moonportfolio-one.vercel.app](https://moonportfolio-one.vercel.app) (Vercel) and `munirahmuda.github.io/moon-portfolio/` (GitHub Pages)
- **Code:** [github.com/MunirahMuda/moon-portfolio](https://github.com/MunirahMuda/moon-portfolio)

This document explains what the site is built with, how the code is organised, and how each effect works, so you can change it without reading every file.

---

## 1. Tech stack

| Layer | Tool | Version | Why it's here |
| --- | --- | --- | --- |
| UI | React | 19 | Components and state |
| Language | TypeScript | 5.9 | Type-safe props and content |
| Animation | [Motion](https://motion.dev) (formerly Framer Motion) | 15 | Scroll-linked values, in-view reveals, springs, exit animations |
| Build | Vite | 8 | Dev server with hot reload, production bundling |
| Styling | Plain CSS (one global stylesheet) | — | Design tokens, fluid type, responsive layouts |
| Fonts | Google Fonts: Fraunces, Manrope, JetBrains Mono | — | Display serif, body sans, small mono labels |
| Linting | ESLint + typescript-eslint + react-hooks | 9 | Catches hook and type mistakes |
| Database | Supabase (`@supabase/supabase-js` 2) | — | Stores visitor "maybes"; loaded only when needed |
| Deploy | `gh-pages` package / `deploy.mjs`, or Vercel | — | See [section 9](#9-scripts-and-deployment) |

There is no UI component library (no MUI, Tailwind or similar). Every component and style in the site is hand-written.

---

## 2. Folder structure

```
moon-portfolio/
├── docs/
│   └── ARCHITECTURE.md      ← this file
├── public/                  ← served as-is, referenced through asset()
│   ├── profile.webp         ← hero portrait
│   ├── moonPicV3.webp       ← moon used in the logo, favicon and contact section
│   └── moonPic.webp         ← previous portrait (unused, kept as a backup)
├── src/
│   ├── main.tsx             ← React entry point
│   ├── App.tsx              ← page assembly: the order of sections
│   ├── data.ts              ← ALL site content (text, jobs, projects, skills, links)
│   ├── lib/maybes.ts        ← Supabase access for the maybes guestbook
│   ├── index.css            ← ALL styles: tokens, layout, components, breakpoints
│   ├── components/          ← reusable pieces and page chrome
│   │   ├── Sky.tsx            fixed background: gradient + parallax starfield canvas
│   │   ├── Nav.tsx            hide-on-scroll header, active section dot, mobile menu
│   │   ├── LogoMoon.tsx       "m🌙on" logo
│   │   ├── MoonPhase.tsx      SVG moon drawn at any phase (new → full)
│   │   ├── MoonProgress.tsx   corner moon that waxes with scroll progress
│   │   ├── SectionHeading.tsx eyebrow + word-by-word title reveal
│   │   └── Footer.tsx         procedurally lit skyline + copyright bar
│   └── contents/            ← one file per page section
│       ├── Hero.tsx           name, portrait with orbits, scroll parallax
│       ├── Intro.tsx          scroll-lit paragraph + count-up stats
│       ├── Experience.tsx     jobs with a self-drawing timeline
│       ├── Projects.tsx       sticky stacking project cards
│       ├── Skills.tsx         velocity marquees + spotlight cards
│       ├── Maybes.tsx         guestbook: constellation of visitor notes + form
│       └── Contact.tsx        rising moon + contact links
├── index.html               ← fonts, meta tags, favicon
├── vite.config.ts           ← base path for deployment
├── supabase/maybes.sql      ← database setup for the maybes guestbook
├── .env.example             ← Supabase env vars template (copy to .env.local)
├── deploy.mjs               ← manual push of dist/ to the gh-pages branch
└── package.json
```

**Rule of thumb:** to change *what the site says*, edit `src/data.ts`. To change *how it looks*, edit `src/index.css`. To change *how it moves*, edit the component in `src/components/` or `src/contents/`.

---

## 3. How the page is assembled

[`src/App.tsx`](../src/App.tsx) renders the whole site in this order:

```tsx
<MotionConfig reducedMotion="user">
  <Sky />            // fixed behind everything (z-index: -1)
  <Nav />            // fixed on top
  <main>
    <Hero />         // #top
    <Intro />        // #intro
    <Experience />   // #experience
    <Projects />     // #projects
    <Skills />       // #skills
    <Maybes />       // #maybes
    <Contact />      // #contact
  </main>
  <Footer />
  <MoonProgress />   // fixed bottom-right
</MotionConfig>
```

- Navigation uses plain anchor links (`href="#projects"`) and CSS `scroll-behavior: smooth`. No JavaScript is needed to scroll.
- `MotionConfig reducedMotion="user"` makes every Motion animation respect the visitor's operating-system "reduce motion" setting.

---

## 4. Content layer: `src/data.ts`

Every piece of text on the site comes from this file, as typed arrays and objects:

| Export | Used by | Shape |
| --- | --- | --- |
| `asset()` | Hero, Nav, Contact | Builds the URL of a file in `public/` (see below) |
| `navItems` | Nav | `{ label, id }`. `id` must match a section's `id` |
| `roleLine` | Hero | `[title, title]` shown under the name |
| `intro` | Intro | One paragraph; each word lights up separately |
| `stats` | Intro | `{ value, suffix, label }`. `value` counts up from 0 |
| `experiences` | Experience | `Experience[]`: company, period, role, and `groups` of bullet points (a group can have its own title and period) |
| `projects` | Projects | `Project[]`: title, type, description, stack, optional `links` |
| `skillCategories` | Skills cards | `{ category, type, description, skills[] }` |
| `marqueeSkills` | Skills marquee | Shorter list so each word is readable while moving |
| `maybesCopy` | Maybes | Every line the Moon says: title, lede paragraphs, form labels, placeholders, the cooldown button text (`resting`) and the name for unsigned notes |
| `pinnedMaybe` | Maybes | Your own maybe, always shown first as the Moon in the constellation |
| `contacts` | Contact | `{ label, value, href }` |

### The `asset()` helper

```ts
export const asset = (file: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${file}`;
```

The site can be served from `/moon-portfolio/` (GitHub Pages) or `/` (Vercel). Hard-coding `/profile.webp` would break on GitHub Pages. Always load files from `public/` through `asset('file.webp')`.

---

## 5. Components and sections

### `Sky.tsx`: the background
- **Gradient:** two colours (top and bottom) are each mapped from `scrollYProgress` with `useTransform`. The sky goes from dusk navy, to near-black at the middle of the page, to a teal "tide" glow at the bottom.
- **Starfield:** a `<canvas>` with roughly one star per 9,000 px² of screen. Each star has a random `depth` (0 to 1) that sets its size, brightness and **parallax speed**: when drawing, its y position is offset by `scrollY × (0.04 + depth × 0.18)` and wrapped around the screen height. Nearer stars move faster, which creates the sense of depth.
- **Shooting stars:** every 7–17 seconds, a fading gradient line crosses the sky.
- **Grain:** a tiny inline SVG noise texture at 6% opacity, so the gradient doesn't band.
- **Reduced motion:** no twinkle or shooting stars, and the canvas redraws only on scroll and resize, not every frame.

### `Nav.tsx`: the header
- **Hide on scroll down, show on scroll up:** compares `scrollY` with its previous value in `useMotionValueEvent`.
- **Glass background** once scrolled more than 24 px (the `.nav--scrolled` class).
- **Active section dot:** an `IntersectionObserver` watches each section, using a narrow band around the middle of the screen (`rootMargin: '-45% 0px -50% 0px'`). The dot uses `layoutId="nav-dot"`, so Motion slides it between links instead of jumping.
- **Mobile menu (≤ 760 px):** a full-screen overlay revealed with an animated `clip-path: circle()` from the top-right corner. Links stagger in, Escape closes it, and page scroll is locked while it's open.

### `MoonPhase.tsx`: the moon graphic
Draws the lit part of a moon as one SVG path: the right half of the circle, plus an elliptical "terminator" curve back to the top.

```ts
const rx = Math.abs(Math.cos(2 * Math.PI * phase)) * r; // terminator width
const gibbous = phase > 0.25 ? 1 : 0;                   // which way it bulges
```

`phase` runs from 0 (new moon) through 0.25 (half) to 0.5 (full). It's reused for the section eyebrows, the project cards and the progress moon.

### `MoonProgress.tsx`: the scroll indicator
Shows `MoonPhase` with `phase = scrollProgress × 0.5`, so the moon goes from new at the top of the page to full at the bottom. Clicking it scrolls back to the top. It fades in after 4% of the page has been scrolled.

### `SectionHeading.tsx`
An eyebrow (moon phase, number, rule, label) plus a large title. Each word of the title sits in a `.mask` span (`overflow: hidden`) and slides up from below when it scrolls into view.

### `Hero.tsx`
- **Name reveal:** each letter of "Munirah" rises out of its own mask, with a 60 ms stagger.
- **Portrait:** a pill-shaped frame inside two stadium-shaped orbit rings, with sparkles travelling along the rings using SVG `<animateMotion>`. The orbit paths are written out by hand so the sparkles follow the ring exactly.
- **Scroll parallax:** while the hero scrolls away, the photo moves down (`0% → 22%`) and tilts slightly, the text moves up (`0% → -40%`) and fades, and the glow behind grows. The two layers moving in opposite directions create depth.

### `Intro.tsx`
- **Scroll-lit paragraph:** the paragraph is split into words. Each word gets its own slice of the section's scroll progress, so word *i* goes from 14% to 100% opacity between `i/n` and `(i+1)/n`. The text "reads itself" as you scroll.
- **Count-up stats:** `useInView` triggers Motion's `animate(0, value)` once, writing each frame straight to `textContent` so React doesn't re-render.

### `Experience.tsx`
- The left column (company, period) is `position: sticky`, so it stays in view while you read the bullets.
- **Self-drawing timeline:** a gradient line whose `scaleY` follows the role's scroll progress, smoothed with `useSpring`.
- Each bullet slides in from the right, and its node "pops" in with a spring. Group titles (such as *KP CDR*) appear in blue mono text inside the timeline.

### `Projects.tsx`: stacking cards
- Each card sits in a `position: sticky` slot whose `top` is a little lower for each card (`12vh + i × 22px`). As you scroll, the next card slides up over the previous one, leaving a small edge of it visible.
- Earlier cards **scale down** and **dim** (`filter: brightness()`) based on the stack's scroll progress, so they appear to recede behind the new card.
- The art panel shows a `MoonPhase` that fills a little more on each card, plus a slowly spinning dashed orbit.
- Cards without `links` show "Client work · code is private".
- On mobile, and with reduced motion on, the cards are a normal (not sticky) list.

### `Skills.tsx`
- **Velocity marquee:** two rows of skill names move sideways every frame (`useAnimationFrame`). The speed is boosted by how fast you're scrolling (`useVelocity(scrollY)`, smoothed with `useSpring`), and the direction **flips** when you scroll back up. The row content is repeated four times and the x position wraps between -50% and 0%, so the loop never shows a gap.
- **Spotlight cards:** `onMouseMove` writes the cursor position to the CSS variables `--mx` and `--my`, and a `radial-gradient` at that spot follows the cursor. Only CSS changes, with no React re-render.

### `Maybes.tsx`: the guestbook sky
Visitors leave a "maybe" (up to 200 characters, optionally signed). It goes live instantly as a star in a small sky.
- **Constellation:** one chain that starts at the Moon's maybe (a ring that glows when chosen), runs through visitors' maybes oldest → newest (turquoise ✧ sparkles that blink and glow when chosen), and ends at a ringed planet. Nodes snake across rows, left→right then right→left (6 per row on wide screens, down to 3 on narrow phones, measured from the sky's width), with a small jitter from a hash of each id, so they keep their place. The dashed lines glow and light up one by one. Only the newest 30 maybes are shown (`MAX_SHOWN`).
- **Reading:** hovering, focusing or tapping a node shows its maybe below the sky (`aria-live`, so screen readers announce it). Unsigned notes show as "A stranger".
- **Sending:** the form is written in the Moon's voice (all wording is in `maybesCopy` in `data.ts`). A new maybe joins the end of the chain and springs up into place. The reading area opens on the newest maybe, and **Read another ✦** steps through them all, ending with the Moon.
- **Anti-spam:**
  - A hidden "website" field traps bots; when it's filled, the form fakes success.
  - Each browser can send one maybe per minute; the send button shows a countdown ring and timer while it waits (it survives a refresh).
  - The database enforces length limits, refuses links and a list of rude English and Malay words, and allows at most 60 notes per 10 minutes across the whole site. The form shows a friendly message for each case.
- **If Supabase isn't configured** (no env vars), the sky still shows your pinned maybe, and the form is replaced by an "opens soon" note.

Data access lives in [`src/lib/maybes.ts`](../src/lib/maybes.ts). The Supabase client is loaded with a dynamic `import()` the first time it's needed, so it isn't part of the initial page download.

### `Contact.tsx`
- **Rising moon:** the moon image moves from `y: 70%` to `0%` as the section scrolls in, and its halo fades in.
- Its container has 140 px of padding and a `mask-image` fade at the bottom. The moon rises from behind a soft horizon, and the glow is never cut into a box.
- **Contact rows:** large links that slide right on hover, with a teal fill sweeping in from the left.

### `Footer.tsx`: the skyline
- 31 buildings and 9 antennas are stored as small arrays of numbers.
- The windows are **procedurally generated**: a deterministic pseudo-random function picks about 18% of window slots to light. The skyline looks the same on every load and in every build.
- Windows flicker and antenna beacons blink using CSS keyframes, each with its own delay.

---

## 6. Animation techniques at a glance

The site uses three kinds of animation. Knowing which kind you're looking at tells you where to change it.

| Kind | How it works | Motion API | Used in |
| --- | --- | --- | --- |
| **Scroll-linked** | The value is a direct function of scroll position, so scrolling back reverses it | `useScroll` + `useTransform` (+ `useSpring` for smoothing) | Sky gradient, hero parallax, intro words, timeline line, project stacking, contact moon, marquee speed |
| **Scroll-triggered** | Plays once when the element enters the viewport | `whileInView` + `viewport={{ once: true }}`, or `useInView` | Section titles, bullets, cards, stats count-up, constellation lines lighting up |
| **Time-based** | Runs on a clock regardless of scroll | `animate`, `useAnimationFrame`, CSS `@keyframes`, SVG `animateMotion`, `<canvas>` loop | Hero intro, twinkling stars, orbits, marquee base speed, skyline lights, blinking maybe stars, cooldown ring |

Almost every animation uses the same easing, `[0.22, 1, 0.36, 1]`, a fast-out, gentle-stop curve (exposed in CSS as `--ease`). Using one curve everywhere makes the site feel consistent.

**Performance notes**
- Only `transform`, `opacity` and `filter` are animated, which are the properties browsers can animate cheaply.
- Scroll-linked values update Motion's own values directly, without React re-renders.
- The canvas caps its pixel ratio at 2× and scales the number of stars to the screen size.

---

## 7. Styling: `src/index.css`

### Design tokens (`:root`)
| Token | Value | Use |
| --- | --- | --- |
| `--night` | `#05070d` | Page base colour |
| `--moon` | `#f2ead7` | Headlines, primary buttons, moon glow |
| `--teal` | `#22c39a` | Accent: labels, chips, timeline |
| `--sky` | `#5aa3f1` | Secondary accent: orbit sparkle, group titles |
| `--turq` | `#3fd6e0` | Maybes only (set on `.maybes`): star outlines, constellation lines, the planet, form focus rings |
| `--text` / `--muted` / `--faint` | white at 100 / 62 / 38% | Text hierarchy |
| `--line` | white at 12% | Borders and dividers |
| `--display` / `--sans` / `--mono` | Fraunces / Manrope / JetBrains Mono | Type families |
| `--gutter` | `clamp(1.25rem, 5vw, 4rem)` | Page side padding |
| `--max` | `1120px` | Content width |

To re-theme the site, change these values. Most colours on the page come from them.

### Conventions
- **Class names** use a BEM-like pattern: `.block`, `.block__part`, `.block--variant` (for example `.project__title`, `.nav--scrolled`).
- **Fluid type and spacing** use `clamp(min, preferred-vw, max)`, so sizes scale smoothly between phone and desktop without many breakpoints.
- The file is ordered to match the page: tokens → sky → nav → shared → hero → intro → experience → projects → skills → maybes → contact → footer → progress moon → reduced motion. The maybes cooldown timer styles sit at the very end, after the reduced-motion block.

### Breakpoints
| Width | What changes |
| --- | --- |
| ≤ 900 px | Stats go from 4 columns to 2 |
| ≤ 860 px | Hero stacks: portrait above text, centred |
| ≤ 760 px | Nav becomes a hamburger. Experience, project cards and skills become one column. Project cards stop being sticky |
| ≤ 560 px | Contact rows and the footer bar rearrange. Maybes nodes shrink to 38 px, and the name field and send button each take a full row |
| ≤ 420 px | Stats become one column |

The number of stars per row in the Maybes sky is set in JavaScript, not CSS, because it changes the node positions. `perRowFor()` in `Maybes.tsx` reads the sky's width with a `ResizeObserver`: 6 per row from 720 px, 5 from 520 px, 4 from 380 px, otherwise 3.

---

## 8. Accessibility

- **Reduced motion** is handled at three levels:
  - `MotionConfig reducedMotion="user"` turns off Motion transforms.
  - A `prefers-reduced-motion` CSS block shortens all keyframes and transitions and un-sticks the project cards.
  - `Sky` and `CountUp` check the setting themselves.
- The page uses semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and real `<a>` and `<button>` elements, so keyboard navigation works.
- Focus rings show for keyboard users (`:focus-visible`).
- Decorative elements (sky, orbits, marquees, skyline, moon art) are `aria-hidden`. The hero name has an `aria-label`, so screen readers say "Munirah" rather than seven separate letters.
- The mobile menu button has `aria-expanded` and a changing `aria-label`, and Escape closes the menu.
- The portrait has descriptive `alt` text. Purely decorative images use `alt=""`.
- In the Maybes sky, every star is a real `<button>`, so it can be reached with Tab and opened with Enter. The chosen maybe is shown in an `aria-live` region, and the form fields have visible labels.

---

## 9. Scripts and deployment

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:5173/moon-portfolio/` |
| `npm run build` | Type-checks (`tsc -b`), then builds into `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run lint` | Runs ESLint |
| `npm run deploy` | Builds, then publishes `dist/` to the `gh-pages` branch with the `gh-pages` package |
| `node deploy.mjs` | Manual alternative: force-pushes the contents of `dist/` to `gh-pages` (run `npm run build` first) |

### Base path
[`vite.config.ts`](../vite.config.ts):

```ts
base: process.env.VITE_BASE_PATH || "/moon-portfolio/"
```

- **GitHub Pages** (`MunirahMuda.github.io/moon-portfolio/`): the default works as is.
- **Vercel** (served from the domain root): set the environment variable `VITE_BASE_PATH=/` in the Vercel project settings. Without it, images and scripts will fail to load.

### Maybes database (Supabase)
1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/maybes.sql`](../supabase/maybes.sql). It creates the `maybes` table, row-level security, column grants and the anti-flood trigger.
3. Copy `.env.example` to `.env.local` and fill in the **Project URL** and **anon / publishable key** from *Project Settings → API*.
4. On Vercel, add the same two variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) under *Settings → Environment Variables*, then redeploy.

The anon key is designed to be public. The database rules are what protect the data: visitors can only insert `message` and `name`, and can only read rows where `approved = true` (the default for new notes). **Never** put the `service_role` key in the site.

**Moderating maybes:** new notes are public immediately. To hide one, open Supabase → *Table Editor* → `maybes` and set `approved` to `false`; to remove it, delete the row. To change the blocked words, edit the `blocked` list in `supabase/maybes.sql` and run the script again.

---

## 10. Common changes

**Add a project:** add an object to `projects` in `src/data.ts`. The stacking effect, numbering and moon phase all adjust automatically.

```ts
{
  title: 'New Project',
  type: 'Personal · Web app',
  description: 'What it does and what you did.',
  stack: ['React.js', 'TypeScript'],
  links: [{ label: 'Live site', href: 'https://…' }], // omit for private work
}
```

**Add a job:** add an entry to `experiences`. Use one `group` without a title for a simple list, or several titled groups to split a role by project.

**Change the portrait:** put the new image in `public/` (WebP, about 700 px wide keeps it small). Update the filename in `Hero.tsx`, and adjust `object-position` on `.hero__pill img` in `index.css` to frame the face.

**Change colours or fonts:** edit the tokens at the top of `index.css`. For fonts, also update the Google Fonts `<link>` in `index.html`.

**Add a nav link:** add to `navItems` and give the new section a matching `id`.

**Change what the Moon says in Maybes:** edit `maybesCopy` in `data.ts`. To change your own pinned note, edit `pinnedMaybe`.

**Change the Maybes limits:**
- Characters per note (200) and per name (40): `MESSAGE_MAX` and `NAME_MAX` in `src/lib/maybes.ts`, and the matching `check` constraints in `supabase/maybes.sql`. Keep the two in step.
- Per-browser wait (1 minute): `COOLDOWN_MS` in `src/lib/maybes.ts`.
- Site-wide cap (60 per 10 minutes) and blocked words: the `maybes_guard` trigger in `supabase/maybes.sql`. Run the script again after editing.
- Notes shown at once (30): `MAX_SHOWN` in `src/lib/maybes.ts`.

---

## 11. Leftovers worth cleaning up

These files came from the original Vite template or the earlier version of the site, and nothing uses them now:

- `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`
- `public/favicon.svg`, `public/icons.svg`
- `public/moonPic.webp` (previous portrait)
- `README.md` (still the default Vite template text)
