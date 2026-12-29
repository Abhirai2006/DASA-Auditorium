import type { Kind } from "./folk";
import type { PhotoKey } from "./photos";

// The six art forms: the colour, painted figure and photograph of each. Used by
// the homepage, and by the admin to show where an uploaded photo will go.
export const ARTS: { id: string; word: string; kind: Kind; photo: PhotoKey; bg: string; ink: string; say: string }[] = [
  { id: "dance", word: "Dance", kind: "dancer", photo: "danceDuet", bg: "#8d2a22", ink: "#f7ecdd", say: "Classical, folk and contemporary" },
  { id: "music", word: "Music", kind: "sitar", photo: "musicSitar", bg: "#424a38", ink: "#f7ecdd", say: "In a city known for its music" },
  { id: "storytelling", word: "Yakshagana", kind: "yaksha", photo: "yakshaganaPortrait", bg: "#dd9f36", ink: "#2b1409", say: "And other storytelling traditions" },
  { id: "theatre", word: "Theatre", kind: "actor", photo: "theatreEnsemble", bg: "#1d3a42", ink: "#f7ecdd", say: "Local and visiting companies" },
  { id: "visual-arts", word: "Craft", kind: "potter", photo: "craftsPottery", bg: "#a4553a", ink: "#f7ecdd", say: "Room for artists and artisans to be seen" },
  { id: "showcases", word: "Schools", kind: "child", photo: "schoolDance", bg: "#2c1a12", ink: "#f7ecdd", say: "A real stage for students" },
];

const more: Record<string, string> = {
  talks: "#1d3a42", conferences: "#424a38", festivals: "#8d2a22", workshops: "#424a38", community: "#a4553a",
};

/** The colours that go with a programme category. */
export function toneFor(category: string): { bg: string; ink: string } {
  const a = ARTS.find((x) => x.id === category);
  return a ? { bg: a.bg, ink: a.ink } : { bg: more[category] ?? "#8d2a22", ink: "#f7ecdd" };
}
