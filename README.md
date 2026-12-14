# Ragul Raj T: Interstellar Portfolio
Live at: https://ragul18raj.github.io/portfolio/
A space-themed portfolio. Behind the whole page is a real-time, ray-marched black hole. Its gravity bends the starlight and its accretion disk glows and spins, all rendered live in WebGL.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

To check the production build:

```bash
npm run build
npm run preview
```

## What's interactive

- **Black hole background** (`src/fx/blackhole.ts`): your cursor is a tiny gravitational lens that bends the stars around it. Clicking empty space, or tapping on a phone, sends a gravitational ripple through space. The camera tilts with your mouse, and as you scroll the black hole drifts aside so you can read, then comes back to centre at the contact section.
- **Cursor** (`src/fx/Cursor.tsx`): a small dot and a ring that both invert the colours beneath them (`mix-blend-mode: difference`), plus a soft warm light that brightens the page around the pointer. The ring changes shape with what you point at:
  - **Buttons and nav links:** it wraps around them like a frame and leans slightly toward the pointer.
  - **Text:** it narrows to a slim text bar.
  - **Elements with `data-cursor="LABEL"`:** it becomes a disc showing that word.
  - **Your own elements:** add `data-cursor-stick` to make the ring wrap around anything else.
- **Hero name:** letters fly in, float weightlessly and get pushed away by your cursor like matter near a gravity well.
- **Smooth motion:** smooth scrolling (Lenis) with GSAP scroll animations. Words light up as you read, headings slide up out of masks, counters count up, the timeline draws itself, planets turn as they pass, and the marquee bands skew with your scroll speed.
- **Projects:** each project is a planet. Cards tilt toward the cursor with a spotlight, and "Enter this world" opens the full details through a circular wormhole transition.
- **Toolkit:** languages orbit a glowing core (hover pauses them), and each skill group is drawn as a constellation. Hover a skill to light its star.
- **Contact:** letters fill with light on hover, and clicking the email address copies it.
- Also: a rotating 4D tesseract, film grain, scramble-text labels, a live Madurai clock and magnetic buttons.

## Desktop and mobile

- **Phones and tablets:** there's no custom cursor (taps send ripples instead), the black hole renders at a lighter resolution, and you get a full-screen menu and single-column layouts.
- **Any device:** the black hole adjusts its own resolution to hold a smooth frame rate.
- **Reduced motion:** if the device asks for less motion (`prefers-reduced-motion`), smooth scrolling, trails, scrambles and looping animations are turned off.

## Edit the content

All text lives in [`src/data/content.ts`](src/data/content.ts): your details, about text, internship, the three projects, hackathons, languages, skills and contact line.

Still to fill in, marked `TODO` in that file:

1. **Hackathon details:** the event names, dates, what you built and your results.

To change a planet's look, edit its `planet.colors` (light, mid, deep) and `ring` in `content.ts`.

## Deploy (GitHub Pages)

1. Push this folder to a new GitHub repository's `main` branch.
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push now publishes the site through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), at `https://ragul18raj.github.io/<repo-name>/`.

After it's live, change `og:image` in `index.html` to the full URL of `og-image.png`, so LinkedIn shows the preview image.

Netlify and Vercel also work: set the build command to `npm run build` and the output folder to `dist`.

## Project structure

```
src/
  data/content.ts        ALL portfolio content
  fx/blackhole.ts        WebGL black hole (shader + adaptive quality)
  fx/Cursor.tsx          high-DPI cursor and stardust trail
  components/            Hero, About, Mission, Projects, Signals, Skills, Contact, Nav, Loader…
  hooks/env.ts           device detection, smooth-scroll and GSAP helpers
  index.css              blend modes, grain, planets, orbits, text effects
```

Fonts (bundled, no external requests): Syne, Space Grotesk, Instrument Serif and JetBrains Mono.
