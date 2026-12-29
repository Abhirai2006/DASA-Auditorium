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

## Photographs

The hero slideshow, "Coming up" carousel, art-form cards, event images and gallery use
representative photographs from Unsplash (free under the Unsplash License), in
`public/photos/`. None were taken at DASA. They are listed, with credits, in
`src/lib/photos.ts`; replace them with DASA's own photographs as they arrive. The footer
credits the photographers.

## Fonts

Gambarino (headlines) and Switzer (text) from Fontshare, self-hosted in `public/fonts/`.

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
- `src/app/sleek.css` holds the current look and loads after `globals.css`.
