// Event data. For the design preview these are SAMPLE events (sample: true).
// Fields follow the content pack's "Event fields" list so they map straight onto
// a Supabase table when the admin panel is built.

export type EventItem = {
  id?: string;
  slug: string;
  poster?: string; // uploaded poster (admin); falls back to a category photo
  title: string;
  date: string; // YYYY-MM-DD (start date)
  endDate?: string; // YYYY-MM-DD, for multi-day events
  startTime: string; // "18:30"
  endTime?: string;
  space: string;
  category: string; // matches a programme id in site.ts
  shortDescription: string;
  description: string[];
  registrationUrl?: string;
  organiser?: string;
  presentedBy?: "dasa" | "hirer"; // DASA's own programme, or an event by a hirer
  accessibilityNotes?: string;
  sample?: boolean;
};

export const events: EventItem[] = [
  {
    slug: "raag-and-rasa",
    title: "Raag & Rasa: An Evening of Hindustani Vocal",
    date: "2027-03-13",
    startTime: "18:30",
    endTime: "21:00",
    space: "Main Auditorium",
    category: "music",
    shortDescription:
      "An evening of khayal and bhajan, celebrating the musical tradition Dharwad is known for.",
    description: [
      "Sample event description. A full description entered by DASA staff through the admin panel will appear here, with details about the artists, the programme and what audiences can expect.",
      "Event pages support several paragraphs, a poster, timings, the space, the presenting partner and accessibility notes.",
    ],
    organiser: "Presenting partner (sample)",
    accessibilityNotes: "Sample note: step-free access and reserved seating can be listed here.",
    sample: true,
  },
  {
    slug: "two-rivers-dance",
    title: "Two Rivers: Bharatanatyam & Kathak",
    date: "2027-03-20",
    startTime: "19:00",
    endTime: "21:00",
    space: "Open-air Amphitheatre",
    category: "dance",
    shortDescription:
      "Two classical dance traditions in conversation on the open-air stage.",
    description: [
      "Sample event description. This is where the full write-up of the performance will appear.",
    ],
    organiser: "Dance school (sample hirer)",
    presentedBy: "hirer",
    sample: true,
  },
  {
    slug: "clay-and-colour",
    title: "Clay & Colour: Crafts of North Karnataka",
    date: "2027-03-24",
    endDate: "2027-04-04",
    startTime: "10:00",
    endTime: "19:00",
    space: "Art Exhibition Space",
    category: "visual-arts",
    shortDescription:
      "An exhibition of work by local artisans, with live demonstrations on weekends.",
    description: [
      "Sample event description for a multi-day exhibition. Opening hours, featured artisans and weekend demonstrations would be listed here.",
    ],
    sample: true,
  },
  {
    slug: "tales-under-the-stars",
    title: "Tales Under the Stars",
    date: "2027-04-03",
    startTime: "18:00",
    endTime: "19:30",
    space: "Open-air Amphitheatre",
    category: "storytelling",
    shortDescription: "Folk tales and stories for families, told in the open air.",
    description: ["Sample event description. Suitable ages, language and storytellers would be listed here."],
    accessibilityNotes: "Sample note: suitable for children aged 5 and up.",
    sample: true,
  },
  {
    slug: "tabla-masterclass",
    title: "Masterclass: Tabla for Young Learners",
    date: "2027-04-10",
    startTime: "10:30",
    endTime: "13:00",
    space: "Rehearsal Room",
    category: "workshops",
    shortDescription: "A hands-on session on rhythm and technique for students aged 10 to 18.",
    description: ["Sample event description. Registration details, what to bring and the teacher's background would appear here."],
    registrationUrl: "#",
    sample: true,
  },
  {
    slug: "the-monsoon-letters",
    title: "The Monsoon Letters",
    date: "2027-04-17",
    startTime: "19:00",
    endTime: "20:45",
    space: "Main Auditorium",
    category: "theatre",
    shortDescription: "A new play about letters, distance and the families who wait for them.",
    description: ["Sample event description. Cast, company, language and running time would be listed here."],
    organiser: "Theatre company (sample hirer)",
    presentedBy: "hirer",
    sample: true,
  },
  {
    slug: "heritage-of-dharwad-talk",
    title: "In Conversation: The Heritage of Dharwad",
    date: "2027-04-24",
    startTime: "17:30",
    endTime: "19:00",
    space: "Conference Room",
    category: "talks",
    shortDescription: "A talk and discussion on the city's music, education and history.",
    description: ["Sample event description. Speakers and the format of the discussion would appear here."],
    sample: true,
  },
  {
    slug: "young-stages-showcase",
    title: "Young Stages: Schools Showcase",
    date: "2027-05-08",
    startTime: "16:00",
    endTime: "19:00",
    space: "Main Auditorium",
    category: "showcases",
    shortDescription: "Students from schools across the district take the main stage.",
    description: ["Sample event description. Participating schools and the running order would appear here."],
    organiser: "School (sample hirer)",
    presentedBy: "hirer",
    sample: true,
  },
];

const IST = "Asia/Kolkata";

function toDate(ymd: string) {
  // Noon UTC keeps the calendar day stable in IST.
  return new Date(`${ymd}T12:00:00Z`);
}

export function todayYmd(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: IST }).format(new Date());
}

export function isPast(e: EventItem, today: string) {
  return (e.endDate ?? e.date) < today;
}

export function sortByDate(list: EventItem[]) {
  return [...list].sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

export function getEvent(slug: string) {
  return events.find((e) => e.slug === slug);
}

export function formatDay(ymd: string) {
  const d = toDate(ymd);
  return {
    day: new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: IST }).format(d),
    month: new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: IST }).format(d),
    weekday: new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: IST }).format(d),
  };
}

export function formatLongDate(ymd: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: IST,
  }).format(toDate(ymd));
}

export function formatDateRange(e: EventItem) {
  if (!e.endDate) return formatLongDate(e.date);
  const f = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", timeZone: IST });
  const y = new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: IST });
  return `${f.format(toDate(e.date))} – ${f.format(toDate(e.endDate))} ${y.format(toDate(e.endDate))}`;
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${period}` : `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatTimeRange(e: EventItem) {
  return e.endTime ? `${formatTime(e.startTime)} – ${formatTime(e.endTime)}` : formatTime(e.startTime);
}

/** True if the event runs on the given day (handles multi-day events). */
export function occursOn(e: EventItem, ymd: string) {
  return e.date <= ymd && ymd <= (e.endDate ?? e.date);
}
