"use client";

import { useSyncExternalStore } from "react";
import { Music2 } from "lucide-react";
import { musicState, quiet, subscribe, toggleMusic } from "@/lib/music";

/** Turns the background music on and off. A note when it is off, moving strokes while it plays. */
export default function MusicButton() {
  const state = useSyncExternalStore(subscribe, musicState, quiet);
  return (
    <button className={`music is-${state}`} aria-pressed={state !== "off"} aria-label="Background music" onClick={() => void toggleMusic()}>
      <Music2 className="music__note" size={19} strokeWidth={2} aria-hidden="true" />
      <span className="music__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="music__word" aria-hidden="true">
        {state === "off" ? "Music" : "Music on"}
      </span>
    </button>
  );
}
