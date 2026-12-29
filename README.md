<div align="center">

<img src="src/app/icon.svg" alt="DASA arch mark" width="88" height="88">

# Dr. Annajirao Sirur Auditorium

**The website of DASA, a home for music, dance, theatre and learning in Dharwad, Karnataka**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-22140d?style=flat-square&logo=nextdotjs&logoColor=f7ecdd)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-9c5239?style=flat-square&logo=react&logoColor=f7ecdd)](https://react.dev)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-545a48?style=flat-square&logo=typescript&logoColor=f7ecdd)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-545a48?style=flat-square&logo=supabase&logoColor=f7ecdd)](https://supabase.com)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-9c5239?style=flat-square&logo=cloudflare&logoColor=f7ecdd)](https://workers.cloudflare.com)

[**View the site**](https://portfolio.dasa-auditorium.workers.dev/) &nbsp;·&nbsp; [Run it locally](#getting-started) &nbsp;·&nbsp; [Architecture](#architecture) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Deploy](#deployment)

<br>

<img src="docs/images/01-opening.webp" alt="The opening: the auditorium's name painted on a terracotta brick wall, with a row of folk figures dancing below it" width="100%">

</div>

<br>

<h2 align="center">The idea</h2>

<p align="center">
The façade designed for the DASA building carries white folk figures painted on terracotta brick.<br>
The website brings that wall to life. The figures dance, form a ring around the sun, and the sun<br>
opens into the auditorium. They then lead visitors through the rest of the site.
</p>

<div align="center">

| The figures form a ring | The sun opens | Inside the auditorium |
| :---: | :---: | :---: |
| <img src="docs/images/02-ring.webp" alt="Figures standing in a ring around a painted sun" width="280"> | <img src="docs/images/03-doorway.webp" alt="The sun opening into a view of the auditorium" width="280"> | <img src="docs/images/04-auditorium.webp" alt="The auditorium, with artwork on its screen and the words More than a venue" width="280"> |

</div>

<h2 align="center">A tour of the site</h2>

<h3 align="center">Art forms</h3>

<p align="center">Each art form has its own colour, painted figure and photograph. Tapping a figure makes it jump.</p>

<div align="center">

| Dance | Music | Yakshagana |
| :---: | :---: | :---: |
| <img src="docs/images/05-dance.webp" alt="Dance screen" width="280"> | <img src="docs/images/06-music.webp" alt="Music screen" width="280"> | <img src="docs/images/07-yakshagana.webp" alt="Yakshagana screen" width="280"> |
| **Theatre** | **Craft** | **Schools** |
| <img src="docs/images/08-theatre.webp" alt="Theatre screen" width="280"> | <img src="docs/images/09-craft.webp" alt="Craft screen" width="280"> | <img src="docs/images/10-schools.webp" alt="Schools screen" width="280"> |

</div>

<h3 align="center">Sections and pages</h3>

<div align="center">

| What's on | About |
| :---: | :---: |
| <img src="docs/images/11-whats-on.webp" alt="List of upcoming events" width="420"> | <img src="docs/images/12-about.webp" alt="About section with a floor pattern drawn behind the text" width="420"> |
| DASA's own programme and events by hirers are listed separately | Who DASA is for, and who funds it |
| **Spaces** | **Legacy** |
| <img src="docs/images/13-spaces.webp" alt="A sideways walk through the building's spaces, with figures walking along the bottom" width="420"> | <img src="docs/images/14-legacy.webp" alt="Five painted scenes telling Dr. Sirur's story" width="420"> |
| A sideways walk through the building | Dr. Annajirao Sirur's story in five painted scenes |
| **Gallery** | **Footer** |
| <img src="docs/images/15-gallery.webp" alt="Gallery heading with a photograph opening between the words" width="420"> | <img src="docs/images/16-footer.webp" alt="Footer with the DASA wordmark painted on brick" width="420"> |
| The first photograph opens to fill the screen | The wall at dusk |
| **Full programme** | **Event page** |
| <img src="docs/images/17-programme.webp" alt="Full programme page with filters and a calendar switch" width="420"> | <img src="docs/images/18-event.webp" alt="Event page with details and an enquiry button" width="420"> |
| Filters, list view and calendar | Details, registration link and an enquiry form |

<br>

**Page not found**

<img src="docs/images/19-not-found.webp" alt="404 page: the wall at night, lit by a figure carrying a lamp" width="640">

A lost figure carries a lamp and follows the pointer

</div>

<h3 align="center">On a phone</h3>

<div align="center">

<img src="docs/images/phone-1-opening.webp" alt="Opening on a phone" width="190"> &nbsp;
<img src="docs/images/phone-2-auditorium.webp" alt="Auditorium on a phone" width="190"> &nbsp;
<img src="docs/images/phone-3-yakshagana.webp" alt="Yakshagana on a phone" width="190"> &nbsp;
<img src="docs/images/phone-4-whats-on.webp" alt="What's on, on a phone" width="190">

<sub>The events shown are samples. Photographs are representative and were not taken at DASA.</sub>

</div>

<h2 align="center">Features</h2>

<div align="center">

| Public site | Admin panel |
| :--- | :--- |
| Programme with filters, list and calendar views | Sign-in through Supabase Auth, and a Today page with the next event and new enquiries |
| Main enquiry form, plus one on every event page | Create, edit, hide and delete events, with a live preview |
| Painted figures that dance and respond to touch | Separate DASA's own events from hirers' events |
| Optional background music, off by default | Manage gallery and art form photographs |
| Animated transitions between sections and pages | Edit address, contacts, social links and an announcement |
| Privacy, terms and accessibility pages | Read enquiries and mark them as replied or archived |

</div>

<h2 align="center" id="architecture">Architecture</h2>

<p align="center">
The site is exported as static files and served by Cloudflare. The browser reads content directly from Supabase,<br>
so new events and photographs appear without a rebuild. Row-level security decides what each person may see or change.
</p>

```mermaid
flowchart TB
    G["GitHub repository"] -->|"push"| B["next build<br/>static export to out/"]
    B -->|"wrangler deploy"| W["Cloudflare Worker<br/>static pages, fonts and sound"]

    W --> V["Visitor's browser<br/>public pages"]
    W --> A["Staff browser<br/>/admin"]

    V -->|"read events and photographs<br/>send enquiries"| R{{"Row-level security"}}
    A -->|"sign in"| AU["Supabase Auth"]
    A -->|"manage content<br/>and enquiries"| R

    subgraph Supabase
        AU
        R --> D[("Postgres<br/>database")]
        R --> S[("Storage<br/>media bucket")]
    end
```

<h3 align="center">How content and enquiries travel</h3>

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Admin user
    participant Admin as Admin panel
    participant DB as Supabase
    participant Site as Public site
    actor Visitor

    Staff->>Admin: Sign in and add an event
    Admin->>Admin: Resize the poster and convert it to WebP
    Admin->>DB: Upload the poster and save the event
    DB->>DB: Check that the user is an admin
    Visitor->>Site: Open the programme
    Site->>DB: Read published events
    DB-->>Site: Events and poster links
    Visitor->>Site: Send an enquiry
    Site->>DB: Insert an enquiry with status "new"
    Staff->>Admin: Open Enquiries
    Admin->>DB: Read it, then mark it as replied
```

<h3 align="center">Database</h3>

<div align="center">

| Table | Holds | Main columns |
| :--- | :--- | :--- |
| `events` | The programme | `slug`, `title`, `category`, `date`, `space`, `presented_by`, `organiser`, `poster_url`, `published` |
| `enquiries` | Messages from both forms | `kind`, `name`, `phone`, `email`, `event_title`, `data`, `status` |
| `gallery` | Gallery photographs | `image_url`, `caption`, `credit`, `sort` |
| `hero_slides` | Art form photographs, matched by name | `image_url`, `label`, `credit`, `sort` |
| `settings` | Contacts, social links and the announcement | `key`, `value` |
| `admins` | Users who may manage the site | `user_id`, linked to Supabase Auth |

<sub>The full definition is in <a href="supabase/schema.sql"><code>supabase/schema.sql</code></a>.</sub>

</div>

<h3 align="center">Who can do what</h3>

<div align="center">

| Data | Public | Signed-in admin |
| :--- | :---: | :---: |
| Published events, gallery, art form photographs, settings | Read | Read and write |
| Hidden events | No access | Read and write |
| Enquiries | Send only | Read and write |
| Files in the `media` bucket | Read | Read and write |

</div>

<h2 align="center" id="how-it-works">How it works</h2>

<div align="center">

| Part | Approach | Code |
| :--- | :--- | :--- |
| Folk figures | Small skeletons drawn on canvas. Arms use two fixed-length bones, and inverse kinematics brings hands to a drum, pipe or pot | [`folk.ts`](src/lib/folk.ts) |
| Scroll scenes | One hook gives each section its scroll progress on every frame, and pauses when the section is off screen | [`useFrame.ts`](src/lib/useFrame.ts) |
| Painted wall | A canvas and the title sit under a CSS mask made from the brick texture, so the paint looks worn into the wall | [`Wall.tsx`](src/components/Wall.tsx) |
| Brushed edges | Clip paths built from summed sine waves, used for the doorway, the art forms and page transitions | [`useFrame.ts`](src/lib/useFrame.ts), [`Curtain.tsx`](src/components/Curtain.tsx) |
| Auditorium screen | A canvas mapped onto the screen in the picture with a `matrix3d` transform | [`Wall.tsx`](src/components/Wall.tsx) |
| Page transitions | Internal links are intercepted, the wall covers the screen, and the router moves on behind it | [`Curtain.tsx`](src/components/Curtain.tsx) |
| Background music | Off by default and downloaded only when switched on. Web Audio loops it without a gap and fades it out in other tabs | [`music.ts`](src/lib/music.ts) |
| Live content | Client hooks read from Supabase once per visit, and fall back to sample content | [`content.ts`](src/lib/content.ts) |

</div>

<h2 align="center">Built with</h2>

<div align="center">

| Tool | Used for |
| :--- | :--- |
| [Next.js 16](https://nextjs.org) and [React 19](https://react.dev) | Pages and components, exported as static files |
| [TypeScript 5](https://www.typescriptlang.org) | Type checking |
| [Supabase](https://supabase.com) | Database, sign-in and photograph storage |
| [Motion](https://motion.dev) (`framer-motion`) and [Lenis](https://lenis.dev) | Interface animation and smooth scrolling |
| Canvas 2D and Web Audio | The painted figures and the background music |
| [Lucide](https://lucide.dev) | Interface icons |
| [Cloudflare Workers](https://workers.cloudflare.com) | Hosting |

</div>

<h2 align="center" id="getting-started">Getting started</h2>

<p align="center">You need <a href="https://nodejs.org">Node.js 22</a>, the version set in <code>.nvmrc</code>.</p>

```bash
npm install
npm run dev
```

<p align="center">Then open <a href="http://localhost:3000">http://localhost:3000</a>.</p>

<div align="center">

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the static site into `out/` |
| `npm run lint` | Checks the code with ESLint |
| `npx wrangler dev` | Serves the built `out/` folder as Cloudflare would |

</div>

<h3 align="center">Environment variables</h3>

<p align="center">All three are optional. Without them, the site uses the values in the code.</p>

<div align="center">

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Address of the Supabase project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key, which is safe to expose in the browser |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, used for link previews |

</div>

<h3 align="center">Setting up Supabase</h3>

1. Create a project, then run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor. It creates the tables, security rules and storage bucket, and is safe to run again.
2. Under **Authentication → Users**, add a user with an email and password.
3. Make that user an admin, using their email:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'staff@example.com'
   on conflict do nothing;
   ```

4. Sign in at `/admin/`.

Databases created from an earlier version may also need [`supabase/grants.sql`](supabase/grants.sql) and [`supabase/presented_by.sql`](supabase/presented_by.sql).

<h2 align="center" id="deployment">Deployment</h2>

<p align="center">The repository is connected to a Cloudflare Worker, which builds and publishes the site when changes are pushed.</p>

<div align="center">

| Setting | Value |
| :--- | :--- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Static files | `out/`, set in `wrangler.jsonc`, which also stops Wrangler from setting up a server build |
| Node.js | 22, set in `.nvmrc` |

</div>

<h2 align="center">Project structure</h2>

```text
├── docs/images/          Pictures used in this README
├── public/
│   ├── building/         Design visualisations of the building
│   ├── photos/           Representative photographs
│   ├── sounds/           Background music, with sources in CREDITS.md
│   └── wall/             Brick, paint and plaster textures
├── src/
│   ├── app/              Pages: home, whats-on, event, trust, admin and policies
│   ├── components/
│   │   ├── Wall.tsx      The opening
│   │   ├── ArtStage.tsx  The six art forms
│   │   ├── Walk.tsx      The walk through the spaces
│   │   ├── Frieze.tsx    Dr. Sirur's story
│   │   ├── Curtain.tsx   Transition between pages
│   │   ├── Touch.tsx     Parallax and pointer reactions
│   │   └── admin/        The admin panel
│   └── lib/
│       ├── arts.ts       The six art forms and their colours
│       ├── folk.ts       The jointed figures, drawn in code
│       ├── music.ts      Optional background music
│       ├── content.ts    Reads content from Supabase, with samples as a fallback
│       └── site.ts       Fixed text: spaces, programmes and legacy
└── supabase/             Database schema and security rules
```

<h2 align="center">Accessibility and privacy</h2>

- The site aims to meet WCAG 2.2 at level AA. It has been checked with axe-core during development, but has not had a formal audit.
- It can be used with a keyboard alone, and shows clearly where the focus is.
- Visitors who ask their device for less motion get a still version of every animated section.
- No music plays until a visitor asks for it, and the choice is not stored.
- The public pages set no advertising or tracking cookies, and there are no visitor analytics.

<h2 align="center">Credits</h2>

<div align="center">

<img src="public/logos/nnp-dark.png#gh-light-mode-only" alt="Nandan Nilekani Philanthropies" width="230"><img src="public/logos/nnp-light.png#gh-dark-mode-only" alt="Nandan Nilekani Philanthropies" width="230">

**Funded and supported by Nandan Nilekani Philanthropies**

<br>

| Material | Source |
| :--- | :--- |
| Building visualisations | Ar. Santhosh K S, [Earth & Ethos](https://earthandethosarchitects.com/). The auditorium view was relit, and its screen shows artwork supplied for this project |
| Photographs | Photographers on [Unsplash](https://unsplash.com/license), listed in [`src/lib/photos.ts`](src/lib/photos.ts) |
| Background music | CC0 recordings from [Freesound](https://freesound.org), listed in [`public/sounds/CREDITS.md`](public/sounds/CREDITS.md) |
| Typeface | [Anek Latin](https://github.com/EkType/Anek) by Ek Type, SIL Open Font License |

<br>

© Dr. Annaji Sirur Auditorium Charity Trust (DASA)

<sub>No open-source licence is granted for this project. The names, logos, photographs and visualisations belong to their owners.</sub>

</div>
