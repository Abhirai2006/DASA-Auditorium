// Site-wide content. Values marked TBC are still to be provided by DASA.
// When the admin panel is built, these move to Supabase so staff can edit them.

export const site = {
  name: "Dr. Annajirao Sirur Auditorium",
  city: "Dharwad",
  shortName: "DASA",
  shortBrand: "DASA Dharwad",
  region: "Dharwad, Karnataka, India",
  positioning: [
    "A cultural institution.",
    "A platform for opportunity.",
    "A catalyst for community development.",
  ],
  capacityLabel: "approx. 400",
  contact: {
    address: null as string | null, // TBC
    mapsUrl: null as string | null, // TBC
    phone: null as string | null, // TBC
    whatsapp: null as string | null, // TBC
    email: null as string | null, // TBC
  },
  social: {
    instagram: null as string | null, // TBC
    facebook: null as string | null, // TBC
    youtube: null as string | null, // TBC
  },
  supporter: "Nilekani Philanthropies",
};

export const nav = [
  { id: "about", label: "About" },
  { id: "spaces", label: "Spaces" },
  { id: "whats-on", label: "What's On" },
  { id: "legacy", label: "Legacy" },
  { id: "gallery", label: "Gallery" },
  { id: "visit", label: "Visit" },
] as const;

export type Space = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  uses: string[];
};

// Descriptions keep to what the content pack confirms; no dimensions or specs until verified.
export const spaces: Space[] = [
  {
    id: "main-auditorium",
    name: "Main Auditorium",
    kind: "Indoor · approx. 400 seats",
    summary:
      "The heart of DASA: an indoor auditorium for concerts, dance, theatre, lectures and conferences, built to bring audiences close to the stage.",
    uses: ["Music", "Dance", "Theatre", "Lectures & conferences"],
  },
  {
    id: "amphitheatre",
    name: "Open-air Amphitheatre",
    kind: "Outdoor",
    summary:
      "An open-air stage for evening performances, festivals, storytelling and community gatherings under the Dharwad sky.",
    uses: ["Festivals", "Folk performance", "Storytelling", "Community events"],
  },
  {
    id: "rehearsal-room",
    name: "Rehearsal Room",
    kind: "Studio",
    summary:
      "A working room for artists and ensembles to prepare, practise and teach, home to workshops and masterclasses.",
    uses: ["Rehearsals", "Workshops", "Masterclasses"],
  },
  {
    id: "conference-room",
    name: "Conference Room",
    kind: "Meeting space",
    summary:
      "A focused room for talks, seminars, meetings and smaller educational programmes.",
    uses: ["Talks", "Seminars", "Meetings"],
  },
  {
    id: "exhibition-space",
    name: "Art Exhibition Space",
    kind: "Gallery",
    summary:
      "A space to show visual arts and crafts, giving local artists and artisans a place to exhibit and connect with audiences.",
    uses: ["Visual arts", "Crafts", "Exhibitions"],
  },
];

export type Programme = { id: string; name: string; blurb: string };

export const programmes: Programme[] = [
  { id: "music", name: "Music", blurb: "Classical, folk and contemporary, in a city with a deep musical heritage." },
  { id: "dance", name: "Dance", blurb: "Classical, folk and contemporary dance on a stage built for movement." },
  { id: "theatre", name: "Theatre", blurb: "Plays and productions from local and visiting companies." },
  { id: "storytelling", name: "Storytelling & Performing Arts", blurb: "Stories, spoken word and other performing traditions." },
  { id: "talks", name: "Talks & Discussions", blurb: "Conversations with artists, thinkers and practitioners." },
  { id: "conferences", name: "Lectures & Conferences", blurb: "A home for learning, ideas and academic gatherings." },
  { id: "festivals", name: "Festivals", blurb: "Multi-day celebrations across the indoor and open-air stages." },
  { id: "visual-arts", name: "Visual Arts & Crafts", blurb: "Exhibitions that give artists and artisans room to be seen." },
  { id: "workshops", name: "Workshops & Masterclasses", blurb: "Hands-on learning with practitioners and teachers." },
  { id: "showcases", name: "School & College Showcases", blurb: "A real stage for students and young talent." },
  { id: "community", name: "Community & Education", blurb: "Programmes made with and for the people of Dharwad." },
];

export const audiences = [
  "Artists",
  "Artisans",
  "Children & young people",
  "Students",
  "Educational institutions",
  "Women",
  "Senior citizens",
  "Families",
  "Local communities",
  "Audiences from neighbouring districts",
];

export const principles = [
  {
    title: "Open to everyone",
    body: "Inclusive and welcoming to people of all beliefs and backgrounds, from Dharwad and the districts around it.",
  },
  {
    title: "Independent",
    body: "Non-partisan, with no affiliation to or endorsement of political parties or religious organisations.",
  },
  {
    title: "Opportunity for artists",
    body: "A place for artists to perform, exhibit, learn, collaborate and earn, and for young talent to grow.",
  },
  {
    title: "Purpose first",
    body: "Financial sustainability supports DASA's charitable, cultural and community purpose, never replaces it.",
  },
];

export const legacy = [
  {
    year: "1912",
    title: "Dharwad becomes home",
    body: "Dr. Annajirao Sirur, a physician trained in Chennai, makes Dharwad his home and establishes a medical practice.",
  },
  {
    year: "Care",
    title: "A generous doctor",
    body: "He is remembered for his generosity towards patients in need.",
  },
  {
    year: "1925",
    title: "Building a livelihood",
    body: "Alongside medicine, he develops business interests, including a timber mill at Saraswatpur.",
  },
  {
    year: "Family",
    title: "Rama",
    body: "His wife Rama was central to the family's story, and to the education and organisation of their household.",
  },
  {
    year: "Today",
    title: "A new chapter",
    body: "DASA carries his name into a new chapter: a cultural institution for Dharwad, rooted in its heritage.",
  },
];

export const galleryItems = [
  { render: "facade", label: "The arcade at dusk", ratio: "wide" },
  { render: "doors", label: "Main doors into the foyer", ratio: "tall" },
  { render: "seats", label: "Seating in the main auditorium", ratio: "square" },
  { render: "stage", label: "The stage", ratio: "square" },
  { render: "arcade", label: "Arches and glazed bays", ratio: "wide" },
  { render: "hall", label: "The hall from the back rows", ratio: "square" },
  { render: "foyer", label: "Foyer", ratio: "square" },
] as const;
