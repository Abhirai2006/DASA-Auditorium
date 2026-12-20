"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import Scene from "./Scene";
import type { Quality } from "./quality";

/** Watches the frame rate in full quality and asks for "lite" if it struggles. */
function FpsGuard({ onSlow }: { onSlow: () => void }) {
  const frames = useRef(0);
  const time = useRef(0);
  const done = useRef(false);
  useFrame((_, dt) => {
    if (done.current) return;
    frames.current += 1;
    time.current += dt;
    // Skip the first second (shader compile, texture upload), then sample 2 seconds.
    if (time.current > 3) {
      const fps = (frames.current - 60) / (time.current - 1);
      done.current = true;
      if (fps < 32) onSlow();
    }
  });
  return null;
}

export default function JourneyCanvas({
  quality,
  active,
  reduceMotion,
  onReady,
  onSlow,
}: {
  quality: Quality;
  active: boolean;
  reduceMotion: boolean;
  onReady: () => void;
  onSlow: () => void;
}) {
  const full = quality === "full";
  return (
    <Canvas
      className="journey__canvas"
      frameloop={active ? "always" : "never"}
      shadows={full ? "percentage" : false}
      dpr={full ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: !full, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 42, position: [-6, 2.1, 42], near: 0.1, far: 500 }}
      onCreated={({ gl }) => {
        gl.toneMapping = full ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.setClearColor("#1D1E1F");
      }}
      aria-hidden="true"
    >
      <Scene quality={quality} reduceMotion={reduceMotion} onReady={onReady} />
      {full && (
        <>
          <EffectComposer multisampling={4}>
            <Bloom intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.2} mipmapBlur />
            <Vignette darkness={0.55} offset={0.25} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
          <FpsGuard onSlow={onSlow} />
        </>
      )}
    </Canvas>
  );
}
