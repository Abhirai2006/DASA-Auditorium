// Representative photographs from Unsplash (free under the Unsplash License).
// They show the art forms DASA will host. None of them were taken at DASA:
// replace them with DASA's own photographs as they become available.

export type Photo = {
  src: string;
  alt: string;
  credit: string;
  source: string; // Unsplash page
  w: number;
  h: number;
};

const p = (file: string, alt: string, credit: string, id: string, w: number, h: number): Photo => ({
  src: `/photos/${file}.webp`,
  alt,
  credit,
  source: `https://unsplash.com/photos/${id}`,
  w,
  h,
});

export const photos = {
  heroBharatanatyam: p("hero-bharatanatyam", "A Bharatanatyam dancer in a red and green silk sari on a dark stage", "Jayanth Muppaneni", "0ahPKGnQJzA", 1920, 1280),
  heroTabla: p("hero-tabla", "A tabla player performing at a microphone", "Judy Fong", "D3n4MpV4G-U", 1920, 1280),
  heroYakshagana: p("hero-yakshagana", "Yakshagana performers in red and gold costumes", "Amrith Shetty", "yxfgsX1rlNM", 1920, 1280),
  heroDanceDrama: p("hero-dance-drama", "A dance-drama ensemble in gold and red costumes on stage", "Lakshmi Narasimha", "N3U6Jrq805E", 1920, 1280),
  heroStudents: p("hero-students", "Students performing a group dance on a lit stage", "Samiul Haque Bhuyan", "5ICTajcjgus", 1920, 1280),
  musicSitar: p("music-sitar", "A sitar player performing in front of a microphone", "Saubhagya Gandharv", "XQ3zQmywpX8", 1200, 800),
  musicConcert: p("music-concert", "Musicians performing Indian classical music", "Anand Godini", "nQvcLz2gaOM", 1200, 800),
  musicHarmonium: p("music-harmonium", "Musicians with harmonium and drums", "Shruti Singh", "mA2T2k0a2lA", 1200, 784),
  danceDuet: p("dance-duet", "Two dancers performing Indian classical dance", "JP Sheard", "ErkOiljcoik", 1200, 800),
  danceSolo: p("dance-solo", "A classical dancer in traditional costume on stage", "Vineeth (atelierbyvineeth)", "FSjVhZgj9OM", 1200, 800),
  theatreEnsemble: p("theatre-ensemble", "A dance-drama ensemble on stage", "Gagan Kumar Chawda", "r8QbBMYPu_o", 1200, 675),
  theatreStage: p("theatre-stage", "Performers on a theatre stage", "Sagar Sharma", "fV1K7NHnJVk", 1200, 800),
  yakshaganaPortrait: p("yakshagana-portrait", "A Yakshagana performer in full costume", "Tarun Raj BN", "9NbR49ehllc", 1200, 1364),
  puppets: p("puppets", "Traditional puppets on a small stage", "Jatin Saini", "v8DBnJFw24w", 1200, 848),
  craftsPottery: p("crafts-pottery", "A potter shaping a vase on the wheel", "Swapnil Dwivedi", "w46tRF64qNc", 1200, 718),
  craftsClay: p("crafts-clay", "A woman shaping clay pots by hand", "Rahim Saikat", "YT8RHVKxFw4", 1200, 800),
  workshopTabla: p("workshop-tabla", "Hands on the tabla, close up", "Saubhagya Gandharv", "sxd-8pyt5cc", 1200, 800),
  schoolDance: p("school-dance", "Four girls in traditional clothing performing a dance", "Sushanta Rokka", "43CuAH4fUlY", 1200, 890),
  schoolCostume: p("school-costume", "Young girls in costume before a performance", "Rajesh Rajput", "A6FMMb0Sia8", 1200, 800),
  schoolChoir: p("school-choir", "Young women in yellow singing together", "Pratyush Mishra", "tD_26vD08iA", 1200, 675),
  children: p("children", "Children watching a performance attentively", "Shashi Ghosh", "kW9AoD3PodQ", 1200, 800),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export const heroSlides: { photo: PhotoKey; label: string }[] = [
  { photo: "heroBharatanatyam", label: "Dance" },
  { photo: "heroTabla", label: "Music" },
  { photo: "heroYakshagana", label: "Yakshagana" },
  { photo: "heroDanceDrama", label: "Theatre" },
  { photo: "heroStudents", label: "Schools & colleges" },
];

/** One photograph per programme category (ids match `programmes` in site.ts). */
export const categoryPhoto: Record<string, PhotoKey> = {
  music: "musicSitar",
  dance: "danceDuet",
  theatre: "theatreEnsemble",
  storytelling: "yakshaganaPortrait",
  talks: "theatreStage",
  conferences: "children",
  festivals: "heroDanceDrama",
  "visual-arts": "craftsPottery",
  workshops: "workshopTabla",
  showcases: "schoolDance",
  community: "schoolCostume",
};

export function photoFor(category: string): Photo {
  return photos[categoryPhoto[category] ?? "musicConcert"];
}
