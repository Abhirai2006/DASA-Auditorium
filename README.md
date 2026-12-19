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

## Deploy on Cloudflare Pages

Connect the GitHub repo in Cloudflare Pages and use:

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node version | 22 (set by `.nvmrc`) |

## Where things live

- `src/lib/site.ts`: site text, contact details (still TBC), spaces, programmes, legacy timeline
- `src/lib/events.ts`: events (currently samples)
- `src/components/`: one file per section of the page
- `src/app/page.tsx`: the home page, in section order
- `src/app/events/[slug]/page.tsx`: a page for each event, with its enquiry form
- `src/app/globals.css`: all styling, with the DASA palette at the top
