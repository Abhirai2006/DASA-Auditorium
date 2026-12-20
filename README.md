# DASA Dharwad website

Website for the Dr. Annajirao Sirur Auditorium, Dharwad. Built with Next.js as a static site.

**Status:** design preview. Events are samples, photos and logos are labelled placeholders, and the
enquiry forms validate but don't send anything yet. The admin panel (Supabase) comes next.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy on Cloudflare (Workers)

The repo is connected to a Cloudflare Worker named `dasa-auditorium`. It serves the static
files from `out`, as set in `wrangler.jsonc`. Without that file, Wrangler tries to set up a
server build (OpenNext), which fails for this static site.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Static files served from | `out` (set in `wrangler.jsonc`) |
| Node version | 22 (set by `.nvmrc`) |

## The 3D journey

The home page opens with a scroll-driven walk into a stylised DASA: plaza at dusk, the
arcade, the doors, the foyer, the hall and the stage. It's built with three.js and
react-three-fiber in `src/components/journey/`.

- The building is an artistic impression built in code, not the real architecture. Swap
  in the architect's model when it's available.
- Materials (`public/textures/`) and the sky (`public/env/sky.webp`) come from Poly Haven
  (CC0). The potted plant (`public/models/plant.glb`) is also Poly Haven (CC0). The sitar
  and harmonium come from Sketchfab under CC BY 4.0 and are credited in the footer.
- The stills in `public/images/render-*.webp` are rendered from the same scene and are
  used as "artistic impression" images until real photographs arrive.
- Weaker devices get a lighter version automatically. Add `?quality=full` or
  `?quality=lite` to the URL to force a tier for testing. Without WebGL, the 2D hero shows.
- Sound plays one real recording, muffled on the plaza and clearer inside. It stays hidden
  until a recording is set in `AMBIENCE` in `src/components/journey/sound.ts`.

## Fonts

Gambarino (headlines) and Switzer (text) from Fontshare, self-hosted in `public/fonts/`.

## Where things live

- `src/lib/site.ts`: site text, contact details (still TBC), spaces, programmes, legacy timeline
- `src/lib/events.ts`: events (currently samples)
- `src/components/`: one file per section of the page
- `src/app/page.tsx`: the home page, in section order
- `src/app/events/[slug]/page.tsx`: a page for each event, with its enquiry form
- `src/app/globals.css`: all styling, with the DASA palette at the top
