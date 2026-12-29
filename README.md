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

## Photographs and building visuals

Art-form, event and gallery photographs are representative ones from Unsplash (free under the
Unsplash License), in `public/photos/`. None were taken at DASA. They are listed, with credits, in
`src/lib/photos.ts`; replace them with DASA's own photographs as they arrive.

`public/building/` holds design visualisations of the DASA building by Ar. Santhosh K S, Earth & Ethos.
They are labelled as visualisations on the page. `hall.webp` was relit, and DASA's artwork
(`screen.webp`) is shown on its cinema screen.

## The painted wall

- `src/lib/folk.ts`: the jointed folk figures, the tree and the sun, drawn in code
- `src/lib/sound.ts`: plays a real recording for each art when a figure is tapped; clips and their sources are in `public/sounds/`
- `src/lib/music.ts` and `src/components/MusicButton.tsx`: the background music (`public/sounds/raga.mp3`), off until a visitor turns it on
- `src/components/Wall.tsx`: the opening; `ArtStage.tsx`: art forms; `Walk.tsx`: spaces; `Frieze.tsx`: Dr. Sirur's story; `Lost.tsx`: the 404 page
- `src/components/Curtain.tsx`: the transition between pages; `Touch.tsx`: parallax (`data-drift`), buttons that lean to the pointer, and the paint label (`data-cue`); `Showcase.tsx`: the first gallery photo's entrance
- `public/wall/`: brick, paint wear, leaf shadow, plaster and border textures, all made for this site
- `src/app/wall.css`: the current look; loads after `globals.css` and `sleek.css`
- Font: Anek Latin by Ek Type (SIL Open Font License), self-hosted

## Where things live

- `src/lib/site.ts`: site text, contact details (still TBC), spaces, programmes, legacy timeline
- `src/lib/events.ts`: events (currently samples)
- `src/components/`: one file per section of the page
- `src/app/page.tsx`: the home page, in section order
- `src/app/events/[slug]/page.tsx`: a page for each event, with its enquiry form
- `src/app/globals.css`: all styling, with the DASA palette at the top

## Before launch

- Search `src` for `<Blank` and replace each marked blank in the privacy and accessibility pages with DASA's answer. DASA should approve all three policy pages.
- Add the trustee names in `src/app/trust/page.tsx`.
- Set `SITE_URL` in `src/lib/meta.ts` to DASA's own domain. It is used for link previews.
