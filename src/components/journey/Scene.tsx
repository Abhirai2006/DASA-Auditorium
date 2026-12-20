"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { journey, range, smooth } from "./store";
import { facadeSign, fontsReady, foyerPanel, glazing, jaali, stageScreen } from "./textures";
import type { Quality } from "./quality";

// ---------------------------------------------------------------------------
// A stylised DASA, built in code with photo-scanned materials (Poly Haven, CC0).
// Not the real building: an interpretation in the content pack's palette, to be
// swapped for the architect's model later.
//
// Layout along -z (metres): plaza (+z) | arcade facade z=0 | loggia + doors z=-4
//   | foyer to z=-18 | hall to z=-58 with the stage at the far end.
// ---------------------------------------------------------------------------

const C = {
  terracotta: "#D0814F",
  terracottaDeep: "#8E4424",
  velvet: "#6E2414",
  olive: "#413A1C",
  bronze: "#3A2C1E",
  brass: "#C9A060",
  sand: "#CDB592",
  ivory: "#EFE6D6",
  glow: "#FFC98A",
};

const FACADE_W = 46;
const ARCH_W = 3.6;
const ARCH_H = 7.2;
const ARCH_X = [-17.4, -11.6, -5.8, 0, 5.8, 11.6, 17.4];
const BASE = 0.6; // top of the front steps

// --- materials --------------------------------------------------------------

const SETS = ["clay_plaster", "brick_pavement_02", "granite_tile", "dark_wooden_planks", "velour_velvet"] as const;
type SetName = (typeof SETS)[number];
type PBRSet = { map: THREE.Texture; normalMap: THREE.Texture; arm: THREE.Texture };

function usePBRSets(): Record<SetName, PBRSet> {
  const urls = SETS.flatMap((n) => [`/textures/${n}_diff.webp`, `/textures/${n}_nor.webp`, `/textures/${n}_arm.webp`]);
  const tex = useLoader(THREE.TextureLoader, urls);
  return useMemo(() => {
    const out = {} as Record<SetName, PBRSet>;
    SETS.forEach((n, i) => {
      const [map, normalMap, arm] = tex.slice(i * 3, i * 3 + 3);
      map.colorSpace = THREE.SRGBColorSpace;
      [map, normalMap, arm].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
      });
      out[n] = { map, normalMap, arm };
    });
    return out;
  }, [tex]);
}

type MatOpts = {
  repeat?: [number, number];
  color?: string;
  roughness?: number;
  normalScale?: number;
  envMapIntensity?: number;
};

/** A standard PBR material from one of the texture sets, with its own tiling. */
function makeMat(set: PBRSet, o: MatOpts = {}, lite = false) {
  const [rx, ry] = o.repeat ?? [1, 1];
  const tile = (t: THREE.Texture) => {
    const c = t.clone();
    c.repeat.set(rx, ry);
    c.needsUpdate = true;
    return c;
  };
  const arm = tile(set.arm);
  return new THREE.MeshStandardMaterial({
    map: tile(set.map),
    normalMap: lite ? null : tile(set.normalMap),
    normalScale: new THREE.Vector2(o.normalScale ?? 1, o.normalScale ?? 1),
    aoMap: arm,
    aoMapIntensity: 0.9,
    roughnessMap: arm,
    roughness: o.roughness ?? 1,
    color: o.color ?? "#ffffff",
    envMapIntensity: o.envMapIntensity ?? 1,
  });
}

function useMaterials(lite: boolean) {
  const sets = usePBRSets();
  return useMemo(() => {
    const plaster = (repeat: [number, number], color: string) =>
      makeMat(sets.clay_plaster, { repeat, color, normalScale: 0.8 }, lite);
    const velvetPhys = (color: string) => {
      const base = makeMat(sets.velour_velvet, { repeat: [3, 3], color }, lite);
      const m = new THREE.MeshPhysicalMaterial({
        map: base.map,
        normalMap: base.normalMap,
        roughnessMap: base.roughnessMap,
        roughness: 1,
        color,
        sheen: 1,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color("#F2A27A"),
      });
      return m;
    };
    return {
      facade: plaster([0.22, 0.22], C.terracotta),
      facadeDeep: plaster([0.3, 0.3], "#A55A33"),
      wallIvory: plaster([0.3, 0.3], C.ivory),
      wallHall: plaster([0.25, 0.25], "#6A4A36"),
      sandstone: plaster([0.5, 0.5], C.sand),
      paving: makeMat(sets.brick_pavement_02, { repeat: [110, 82], color: "#E2C7A8", normalScale: 1.2 }, lite),
      granite: makeMat(sets.granite_tile, { repeat: [5, 6], color: "#B9AFA6", roughness: 0.55, envMapIntensity: 1.4 }, lite),
      graniteLong: makeMat(sets.granite_tile, { repeat: [20, 1.4], color: "#B9AFA6", roughness: 0.55, envMapIntensity: 1.4 }, lite),
      wood: makeMat(sets.dark_wooden_planks, { repeat: [12, 16], color: "#C29A78" }, lite),
      woodWarm: makeMat(sets.dark_wooden_planks, { repeat: [3, 2], color: "#E0B48A" }, lite),
      woodLong: makeMat(sets.dark_wooden_planks, { repeat: [18, 1.2], color: "#E0B48A" }, lite),
      curtain: velvetPhys(C.velvet),
      seat: velvetPhys(C.terracottaDeep),
      bronze: new THREE.MeshStandardMaterial({ color: C.bronze, metalness: 0.85, roughness: 0.38 }),
      brass: new THREE.MeshStandardMaterial({ color: C.brass, metalness: 1, roughness: 0.28 }),
      olive: new THREE.MeshStandardMaterial({ color: C.olive, metalness: 0.4, roughness: 0.55 }),
    };
  }, [sets, lite]);
}
type Mats = ReturnType<typeof useMaterials>;

// --- shape helpers ----------------------------------------------------------

function archHole(cx: number, w: number, h: number, bottom = 0.02) {
  const p = new THREE.Path();
  const r = w / 2;
  p.moveTo(cx - r, bottom);
  p.lineTo(cx - r, h - r);
  p.absarc(cx, h - r, r, Math.PI, 0, true);
  p.lineTo(cx + r, bottom);
  p.lineTo(cx - r, bottom);
  return p;
}

function rectShape(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.lineTo(-w / 2, 0);
  return s;
}

function rectHole(x: number, y: number, w: number, h: number) {
  const p = new THREE.Path();
  p.moveTo(x - w / 2, y);
  p.lineTo(x - w / 2, y + h);
  p.lineTo(x + w / 2, y + h);
  p.lineTo(x + w / 2, y);
  p.lineTo(x - w / 2, y);
  return p;
}

/** Box with world-scaled UVs so textures don't stretch on long pieces. */
function box(w: number, h: number, d: number) {
  return new THREE.BoxGeometry(w, h, d);
}

// --- camera path ------------------------------------------------------------

type Key = { p: number; pos: [number, number, number]; look: [number, number, number] };
const KEYS: Key[] = [
  { p: 0.0, pos: [-6, 1.5, 44], look: [0, 3.4, 0] },
  { p: 0.12, pos: [-2, 1.7, 27], look: [0, 4.8, 0] },
  { p: 0.24, pos: [0, 1.85, 10], look: [0, 3.8, -4] },
  { p: 0.34, pos: [0, 1.75, 0.6], look: [0, 2.4, -8] },
  { p: 0.43, pos: [0, 1.75, -7], look: [-2.4, 2.5, -11] },
  { p: 0.52, pos: [0, 2.7, -14.6], look: [1.2, 3.8, -22] },
  { p: 0.59, pos: [0, 4.5, -19.6], look: [0, 3.2, -40] },
  { p: 0.71, pos: [0, 4.1, -29], look: [0, 3.8, -50] },
  { p: 0.82, pos: [0, 3.1, -37.5], look: [0, 4.9, -52] },
  { p: 1.0, pos: [0, 2.3, -41.6], look: [0, 4.15, -56] },
];

function useCameraPath() {
  return useMemo(() => {
    const pos = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal");
    const look = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, "centripetal");
    const toU = (p: number) => {
      for (let i = 0; i < KEYS.length - 1; i++) {
        const a = KEYS[i];
        const b = KEYS[i + 1];
        if (p <= b.p) return (i + (p - a.p) / (b.p - a.p)) / (KEYS.length - 1);
      }
      return 1;
    };
    return { pos, look, toU };
  }, []);
}

function CameraRig({ reduceMotion }: { reduceMotion: boolean }) {
  const path = useCameraPath();
  const lookRef = useRef(new THREE.Vector3());
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const size = state.size;
    const look = lookRef.current;
    const portrait = size.width / size.height < 0.8;
    const fov = portrait ? 62 : 42;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const u = path.toU(journey.progress);
    path.pos.getPoint(u, camera.position);
    path.look.getPoint(u, look);
    if (portrait) {
      const extra = (1 - smooth(range(journey.progress, 0, 0.26))) * 30;
      camera.position.z += extra;
      camera.position.x *= 0.3;
      camera.position.y += extra * 0.1;
    }
    pointer.current.x += (journey.pointer.x - pointer.current.x) * 0.04;
    pointer.current.y += (journey.pointer.y - pointer.current.y) * 0.04;
    look.x += pointer.current.x * 1.2;
    look.y += pointer.current.y * 0.6;
    if (!reduceMotion) camera.position.y += Math.sin(state.clock.elapsedTime * 0.7) * 0.02;
    camera.lookAt(look);
  });
  return null;
}

// --- sky, sun and atmosphere -------------------------------------------------

function Sky({ lite }: { lite: boolean }) {
  const raw = useLoader(THREE.TextureLoader, "/env/sky.webp");
  const sky = useMemo(() => {
    const t = raw.clone();
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [raw]);
  const sun = useRef<THREE.DirectionalLight>(null);
  const outside = useMemo(() => new THREE.Color("#6E5A60"), []);
  const inside = useMemo(() => new THREE.Color("#140F0C"), []);

  useFrame((state) => {
    const s = state.scene;
    if (s.background !== sky) {
      s.background = sky;
      s.environment = sky;
      // Put the setting sun low on the left, so it rakes across the facade.
      s.backgroundRotation.set(0, -1.9, 0);
      s.environmentRotation.set(0, -1.9, 0);
      s.fog = new THREE.Fog(outside.clone(), 40, 210);
    }
    const t = smooth(range(journey.progress, 0.3, 0.45));
    s.environmentIntensity = 1.25 * (1 - t) + 0.12 * t;
    s.backgroundIntensity = 1;
    if (sun.current) sun.current.intensity = 4.2 * (1 - t);
    const fog = s.fog as THREE.Fog;
    fog.color.copy(outside).lerp(inside, t);
    fog.near = 40 * (1 - t) + 16 * t;
    fog.far = 210 * (1 - t) + 70 * t;
  });

  return (
    <directionalLight
      ref={sun}
      position={[-38, 11, 26]}
      color="#FFB27A"
      intensity={4.2}
      castShadow={!lite}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-radius={4}
      shadow-normalBias={0.03}
      shadow-camera-left={-30}
      shadow-camera-right={30}
      shadow-camera-top={18}
      shadow-camera-bottom={-6}
      shadow-camera-near={1}
      shadow-camera-far={120}
    />
  );
}

// --- exterior ---------------------------------------------------------------

function Exterior({ lite, m, tex }: { lite: boolean; m: Mats; tex: Textures }) {
  const arcade = useMemo(() => {
    const s = rectShape(FACADE_W, 9.4);
    ARCH_X.forEach((x) => s.holes.push(archHole(x, ARCH_W, ARCH_H)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
    g.translate(0, 0, -1.2);
    return g;
  }, []);

  const loggiaBack = useMemo(() => {
    const s = rectShape(FACADE_W - 1, 9.4);
    s.holes.push(rectHole(0, 0.02, 3.0, 4.6));
    return new THREE.ShapeGeometry(s);
  }, []);

  const glass = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex.glazing, toneMapped: false, color: new THREE.Color(1.15, 1.05, 0.95) }),
    [tex.glazing]
  );
  const jaaliMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: C.sand,
        alphaMap: tex.jaali,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.9,
      }),
    [tex.jaali]
  );
  const letters = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: C.brass,
        metalness: 0.7,
        roughness: 0.35,
        alphaMap: tex.sign,
        transparent: true,
        // Softly backlit letters, as signage usually is at dusk
        emissive: new THREE.Color("#FFC27A"),
        emissiveMap: tex.sign,
        emissiveIntensity: 0.9,
      }),
    [tex.sign]
  );

  const lanterns = lite ? [9, 21] : [6, 12, 18, 24];

  return (
    <group>
      {/* Plaza */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 20]} material={m.paving} receiveShadow>
        <planeGeometry args={[240, 180]} />
      </mesh>
      {/* Front steps in stone */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.2, 3.3 - i * 0.55]} material={m.sandstone} receiveShadow castShadow={!lite}>
          {/* each step runs back under the one above */}
          <primitive object={box(FACADE_W + 2.4 - i * 0.8, 0.2, 2.2)} attach="geometry" />
        </mesh>
      ))}

      {/* Arcade */}
      <mesh geometry={arcade} position={[0, BASE, 0]} material={m.facade} castShadow={!lite} receiveShadow />
      {/* Keystones and impost blocks */}
      {ARCH_X.map((x) => (
        <group key={x}>
          <mesh position={[x, BASE + ARCH_H + 0.12, 0.08]} material={m.sandstone} castShadow={!lite}>
            <boxGeometry args={[0.5, 0.75, 0.22]} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[x + side * (ARCH_W / 2 + 0.28), BASE + ARCH_H - ARCH_W / 2, 0.06]}
              material={m.sandstone}
            >
              <boxGeometry args={[0.56, 0.26, 0.18]} />
            </mesh>
          ))}
          {/* Pier bases */}
          {[-1, 1].map((side) => (
            <mesh key={`b${side}`} position={[x + side * (ARCH_W / 2 + 1.1), BASE + 0.45, 0.08]} material={m.sandstone} receiveShadow>
              <boxGeometry args={[2.0, 0.9, 0.2]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* String course above the arches */}
      <mesh position={[0, BASE + 8.45, 0.12]} material={m.sandstone} castShadow={!lite} receiveShadow>
        <boxGeometry args={[FACADE_W + 0.3, 0.32, 0.5]} />
      </mesh>

      {/* Upper band: plaster, a recessed panel with brass lettering, jaali screens either side */}
      <mesh position={[0, BASE + 11.4, -0.8]} material={m.facade} castShadow={!lite} receiveShadow>
        <boxGeometry args={[FACADE_W, 3.8, 1.6]} />
      </mesh>
      <mesh position={[0, BASE + 11.3, 0.005]} material={m.facadeDeep}>
        <planeGeometry args={[27, 2.4]} />
      </mesh>
      <mesh position={[0, BASE + 11.3, 0.03]} material={letters}>
        <planeGeometry args={[24, 3]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 18.2, BASE + 11.3, 0]}>
          <mesh position={[0, 0, -0.25]}>
            <planeGeometry args={[6.2, 2.6]} />
            <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(1.4)} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={jaaliMat}>
            <planeGeometry args={[6.2, 2.6]} />
          </mesh>
          {/* the jaali sits in a deep reveal */}
          <mesh position={[0, 0, -0.12]} material={m.facadeDeep}>
            <boxGeometry args={[6.4, 2.8, 0.2]} />
          </mesh>
        </group>
      ))}
      {/* Cornice: layered, like a stone coping */}
      <mesh position={[0, BASE + 13.45, -0.6]} material={m.sandstone} castShadow={!lite}>
        <boxGeometry args={[FACADE_W + 1.0, 0.3, 2.3]} />
      </mesh>
      <mesh position={[0, BASE + 13.75, -0.7]} material={m.olive} castShadow={!lite}>
        <boxGeometry args={[FACADE_W + 1.6, 0.3, 2.6]} />
      </mesh>

      {/* Loggia: granite floor, wooden ceiling, glazed bays and the main doors */}
      <mesh position={[0, BASE + 0.01, -2.6]} rotation-x={-Math.PI / 2} material={m.graniteLong} receiveShadow>
        <planeGeometry args={[FACADE_W - 1, 3]} />
      </mesh>
      <mesh position={[0, BASE + 7.9, -2.6]} rotation-x={Math.PI / 2} material={m.woodLong}>
        <planeGeometry args={[FACADE_W - 1, 3]} />
      </mesh>
      <mesh geometry={loggiaBack} position={[0, BASE, -4.2]} material={m.wallIvory} receiveShadow />
      {ARCH_X.filter((x) => x !== 0).map((x) => (
        <group key={x} position={[x, BASE, -4.17]}>
          <mesh position={[0, 2.9, 0]} material={glass}>
            <planeGeometry args={[2.6, 5.4]} />
          </mesh>
          <mesh position={[0, 5.68, 0.04]} material={m.bronze}>
            <boxGeometry args={[2.8, 0.16, 0.08]} />
          </mesh>
        </group>
      ))}
      {/* Downlights in the loggia ceiling */}
      {ARCH_X.map((x) => (
        <mesh key={x} position={[x, BASE + 7.88, -2.6]} rotation-x={Math.PI / 2}>
          <circleGeometry args={[0.14, 20]} />
          <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(3)} toneMapped={false} />
        </mesh>
      ))}
      {!lite &&
        [-11.6, 0, 11.6].map((x) => (
          <pointLight key={x} position={[x, BASE + 7.2, -2.6]} color={C.glow} intensity={14} distance={9} decay={1.6} />
        ))}

      {/* Fly tower rising behind */}
      <mesh position={[0, 19.2, -38]} material={m.facadeDeep}>
        <boxGeometry args={[30.5, 4.6, 41]} />
      </mesh>
      <mesh position={[0, 21.65, -38]} material={m.olive}>
        <boxGeometry args={[31.4, 0.3, 41.8]} />
      </mesh>

      {/* Bronze lanterns along the approach */}
      {lanterns.flatMap((z) =>
        [-4.6, 4.6].map((x) => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 0.55, 0]} material={m.bronze} castShadow={!lite}>
              <cylinderGeometry args={[0.16, 0.2, 1.1, 16]} />
            </mesh>
            <mesh position={[0, 1.3, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.42, 16]} />
              <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(2.6)} toneMapped={false} />
            </mesh>
            <mesh position={[0, 1.56, 0]} material={m.bronze}>
              <cylinderGeometry args={[0.2, 0.17, 0.1, 16]} />
            </mesh>
          </group>
        ))
      )}
      {!lite &&
        lanterns.slice(0, 2).map((z) => (
          <pointLight key={z} position={[0, 1.6, z]} color={C.glow} intensity={6} distance={10} decay={1.6} />
        ))}

      <Suspense fallback={null}>
        <Plants />
      </Suspense>

      {/* Warm uplights washing the facade */}
      {[-11, 11].map((x) => (
        <spotLight
          key={x}
          position={[x, 0.4, 8]}
          target-position={[x, 9, 0]}
          angle={0.62}
          penumbra={0.9}
          intensity={lite ? 120 : 190}
          distance={34}
          color="#FFB57A"
        />
      ))}
    </group>
  );
}

function Plants() {
  const gltf = useLoader(GLTFLoader, "/models/plant.glb", (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  const make = useMemo(
    () => () => {
      const o = gltf.scene.clone(true);
      const b = new THREE.Box3().setFromObject(o);
      const s = 1.9 / (b.max.y - b.min.y);
      o.scale.setScalar(s);
      o.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.castShadow = true;
      });
      return o;
    },
    [gltf]
  );
  const plants = useMemo(() => [make(), make(), make(), make()], [make]);
  return (
    <group>
      {[-3.6, 3.6, -9.4, 9.4].map((x, i) => (
        <primitive key={x} object={plants[i]} position={[x, BASE, 1.6]} rotation-y={i * 1.3} />
      ))}
    </group>
  );
}

/** R3F doesn't add spotlight targets to the scene; make sure they update. */
function TargetFix() {
  const done = useRef(false);
  useFrame((state) => {
    if (done.current) return;
    done.current = true;
    state.scene.traverse((o) => {
      const s = o as THREE.SpotLight;
      if (s.isSpotLight && !s.target.parent) state.scene.add(s.target);
    });
  });
  return null;
}

// --- doors ------------------------------------------------------------------

function Doors({ m }: { m: Mats }) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame(() => {
    const a = smooth(range(journey.progress, 0.26, 0.335)) * Math.PI * 0.58;
    if (left.current) left.current.rotation.y = a;
    if (right.current) right.current.rotation.y = -a;
  });
  const leaf = (
    <>
      <mesh position={[0.75, 2.3, 0]} material={m.wood} castShadow>
        <boxGeometry args={[1.5, 4.6, 0.1]} />
      </mesh>
      <mesh position={[1.3, 2.3, 0.1]} material={m.brass}>
        <boxGeometry args={[0.05, 1.2, 0.05]} />
      </mesh>
    </>
  );
  return (
    <group position={[0, BASE, -4.22]}>
      <group ref={left} position={[-1.5, 0, 0]}>
        {leaf}
      </group>
      <group ref={right} position={[1.5, 0, 0]} scale-x={-1}>
        {leaf}
      </group>
      {/* bronze door frame */}
      <mesh position={[0, 4.68, 0.05]} material={m.bronze}>
        <boxGeometry args={[3.3, 0.16, 0.16]} />
      </mesh>
      {[-1.58, 1.58].map((x) => (
        <mesh key={x} position={[x, 2.34, 0.05]} material={m.bronze}>
          <boxGeometry args={[0.16, 4.68, 0.16]} />
        </mesh>
      ))}
    </group>
  );
}

// --- foyer ------------------------------------------------------------------

function Foyer({ m, tex }: { m: Mats; tex: Textures }) {
  const len = 14;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, BASE + 0.01, -11.2]} material={m.granite} receiveShadow>
        <planeGeometry args={[12, len]} />
      </mesh>
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, BASE + 3.5, -11.2]} rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2} material={m.wallIvory}>
          <planeGeometry args={[len, 7]} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} position={[0, BASE + 7, -11.2]}>
        <planeGeometry args={[12, len]} />
        <meshStandardMaterial color="#1F1915" roughness={1} />
      </mesh>
      {/* Wooden ceiling slats */}
      {Array.from({ length: 22 }).map((_, i) => (
        <mesh key={i} position={[-5.25 + i * 0.5, BASE + 6.75, -11.2]} material={m.woodWarm}>
          <boxGeometry args={[0.16, 0.4, len]} />
        </mesh>
      ))}
      {/* Cove light along the top of each wall */}
      {[-5.9, 5.9].map((x) => (
        <mesh key={x} position={[x, BASE + 6.4, -11.2]}>
          <boxGeometry args={[0.05, 0.08, len]} />
          <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(2.4)} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, BASE + 5.6, -8]} color={C.glow} intensity={24} distance={14} decay={1.5} />
      <pointLight position={[0, BASE + 5.6, -15]} color={C.glow} intensity={20} distance={14} decay={1.5} />

      {(
        [
          [-5.95, -8, tex.portrait, Math.PI / 2],
          [-5.95, -12.6, tex.year, Math.PI / 2],
          [5.95, -9.8, tex.words, -Math.PI / 2],
        ] as const
      ).map(([x, z, map, ry], i) => (
        <group key={i} position={[x, BASE + 3.2, z]} rotation-y={ry}>
          <mesh position={[0, 0, -0.03]} material={m.brass}>
            <boxGeometry args={[2.5, 3.3, 0.05]} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[2.36, 3.14]} />
            <meshStandardMaterial map={map} roughness={0.85} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.14} />
          </mesh>
        </group>
      ))}

      {/* Stone steps up to the back of the hall */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, BASE + (i + 1) * 0.2, -14.3 - i * 0.62]} material={m.granite} receiveShadow>
          <boxGeometry args={[4.4, (i + 1) * 0.4, 0.62]} />
        </mesh>
      ))}
    </group>
  );
}

// --- hall ---------------------------------------------------------------------

const STAGE_Z = -46.5;
const RAKE = 0.16;

function useSeats() {
  return useMemo(() => {
    const seats: THREE.Matrix4[] = [];
    const rows: { r: number; y: number; theta: number }[] = [];
    const d = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const r = 5 + i * 1.08;
      const y = BASE + Math.max(0, r - 5) * RAKE;
      const theta = Math.min(0.95, Math.asin(Math.min(1, 13.4 / r)));
      rows.push({ r, y, theta });
      const n = Math.floor((r * theta - 0.8) / 0.68);
      for (let s = 0; s <= n; s++) {
        for (const side of [-1, 1]) {
          const a = side * (0.8 / r + (s * 0.68) / r);
          if (Math.abs(a) > theta) continue;
          d.position.set(Math.sin(a) * r, y, STAGE_Z + Math.cos(a) * r);
          d.rotation.set(0, a, 0);
          d.updateMatrix();
          seats.push(d.matrix.clone());
        }
      }
    }
    return { seats, rows };
  }, []);
}

function Seats({ m }: { m: Mats }) {
  const { seats, rows } = useSeats();
  const ref = useRef<THREE.InstancedMesh>(null);
  const geom = useMemo(() => {
    const cushion = new RoundedBoxGeometry(0.54, 0.14, 0.48, 2, 0.05);
    cushion.translate(0, 0.46, 0);
    const back = new RoundedBoxGeometry(0.54, 0.7, 0.12, 2, 0.05);
    back.rotateX(-0.12);
    back.translate(0, 0.84, 0.22);
    const arm = new RoundedBoxGeometry(0.06, 0.08, 0.42, 1, 0.02);
    const armL = arm.clone().translate(-0.3, 0.64, 0.02);
    const armR = arm.clone().translate(0.3, 0.64, 0.02);
    return mergeGeometries([cushion, back, armL, armR].map((g) => (g.index ? g.toNonIndexed() : g)));
  }, []);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    seats.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.instanceMatrix.needsUpdate = true;
    // Bounds were measured before the instances existed; recompute so culling works.
    mesh.computeBoundingSphere();
  }, [seats]);

  const terraces = useMemo(
    () =>
      rows.map((row) => {
        const g = new THREE.RingGeometry(row.r - 0.56, row.r + 0.56, 48, 1, Math.PI / 2 - row.theta - 0.05, row.theta * 2 + 0.1);
        g.rotateX(Math.PI / 2);
        return { g, y: row.y };
      }),
    [rows]
  );
  const aisle = useMemo(() => rows.map((row) => new THREE.Vector3(0.62, row.y + 0.04, STAGE_Z + row.r)), [rows]);

  return (
    <group>
      <instancedMesh ref={ref} args={[geom, m.seat, seats.length]} />
      {terraces.map((t, i) => (
        <mesh key={i} geometry={t.g} position={[0, t.y, STAGE_Z]} material={m.wood} />
      ))}
      {aisle.flatMap((v, i) =>
        [-1, 1].map((side) => (
          <mesh key={`${i}${side}`} position={[v.x * side, v.y, v.z]}>
            <boxGeometry args={[0.08, 0.03, 0.08]} />
            <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(3)} toneMapped={false} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Hall({ m, tex, lite }: { m: Mats; tex: Textures; lite: boolean }) {
  const backWall = useMemo(() => {
    const s = rectShape(30, 16);
    s.holes.push(rectHole(0, 2.4, 4.4, 4.8));
    return new THREE.ShapeGeometry(s);
  }, []);
  const proscenium = useMemo(() => {
    const s = rectShape(30, 16);
    const hole = new THREE.Path();
    const w = 18;
    const bottom = 1.1;
    const top = 9.8;
    const r = 1.4;
    hole.moveTo(-w / 2, bottom);
    hole.lineTo(-w / 2, top - r);
    hole.quadraticCurveTo(-w / 2, top, -w / 2 + r, top);
    hole.lineTo(w / 2 - r, top);
    hole.quadraticCurveTo(w / 2, top, w / 2, top - r);
    hole.lineTo(w / 2, bottom);
    hole.lineTo(-w / 2, bottom);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
    return g;
  }, []);

  const fins = useRef<THREE.InstancedMesh>(null);
  const finCount = 2 * 16;
  useEffect(() => {
    const mesh = fins.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    let i = 0;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 16; k++) {
        d.position.set(side * 14.7, 8, -20 - k * 1.7);
        d.updateMatrix();
        mesh.setMatrixAt(i++, d.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  const stars = useRef<THREE.InstancedMesh>(null);
  const starCount = lite ? 70 : 160;
  useEffect(() => {
    const mesh = stars.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    const rnd = (k: number) => ((Math.sin(k * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    for (let i = 0; i < starCount; i++) {
      d.position.set(-13 + rnd(i) * 26, 16.3, -19 - rnd(i + 999) * 27);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [starCount]);

  const house = useRef<THREE.PointLight[]>([]);
  const beams = useRef<THREE.MeshBasicMaterial[]>([]);
  const spot = useRef<THREE.SpotLight>(null);
  useFrame(() => {
    const p = journey.progress;
    const enter = smooth(range(p, 0.5, 0.6));
    const show = smooth(range(p, 0.82, 0.95));
    house.current.forEach((l) => l && (l.intensity = 42 * enter * (1 - 0.7 * show)));
    beams.current.forEach((b) => b && (b.opacity = 0.045 * show));
    if (spot.current) spot.current.intensity = 420 * show;
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, BASE, -38]} material={m.wood}>
        <planeGeometry args={[30, 40]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 3.0, -21.4]} material={m.wood}>
        <planeGeometry args={[30, 6.8]} />
      </mesh>
      {[-15, 15].map((x) => (
        <mesh key={x} position={[x, 8.6, -38]} rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2} material={m.wallHall}>
          <planeGeometry args={[40, 16]} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} position={[0, 16.4, -38]}>
        <planeGeometry args={[30, 40]} />
        <meshStandardMaterial color="#17130F" roughness={1} />
      </mesh>
      <mesh geometry={backWall} position={[0, BASE, -18]} material={m.wallHall} />
      <instancedMesh ref={fins} args={[undefined, m.wood, finCount]}>
        <boxGeometry args={[0.45, 13.5, 0.55]} />
      </instancedMesh>
      <instancedMesh ref={stars} args={[undefined, undefined, starCount]}>
        <sphereGeometry args={[0.06, 6, 4]} />
        <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(2.4)} toneMapped={false} />
      </instancedMesh>

      <Seats m={m} />

      {/* Stage */}
      <mesh position={[0, BASE + 0.55, -52.5]} material={m.wood}>
        <boxGeometry args={[22, 1.1, 11]} />
      </mesh>
      <mesh geometry={proscenium} position={[0, BASE, -47.4]} material={m.facade} />
      <mesh position={[0, 8.6, -57.95]}>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#120E0B" roughness={1} />
      </mesh>
      <mesh position={[0, 6.4, -57.8]}>
        <planeGeometry args={[15, 7.5]} />
        <meshBasicMaterial map={tex.screen} toneMapped={false} color="#C9C2BA" />
      </mesh>
      <Curtain m={m} />
      <Suspense fallback={null}>
        <StageProps m={m} />
      </Suspense>

      {[-10, 10].map((x, i) => (
        <pointLight
          key={x}
          ref={(l) => {
            if (l) house.current[i] = l;
          }}
          position={[x, 10, -32]}
          color={C.glow}
          intensity={0}
          distance={30}
          decay={1.4}
        />
      ))}
      {!lite && (
        <pointLight
          ref={(l) => {
            if (l) house.current[2] = l;
          }}
          position={[0, 12, -24]}
          color={C.glow}
          intensity={0}
          distance={26}
          decay={1.4}
        />
      )}
      <spotLight
        ref={spot}
        position={[0, 15, -40]}
        target-position={[0, 1.7, -51]}
        angle={0.3}
        penumbra={0.65}
        intensity={0}
        distance={40}
        color="#FFE2BC"
      />
      {[-5, 0, 5].map((x, i) => (
        <mesh key={x} position={[x * 0.6, 9.2, -46]} rotation-x={0.5} rotation-z={-x * 0.045}>
          <coneGeometry args={[2.1, 14, 32, 1, true]} />
          <meshBasicMaterial
            ref={(mat) => {
              if (mat) beams.current[i] = mat;
            }}
            color="#FFD9A8"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function Curtain({ m }: { m: Mats }) {
  const ref = useRef<THREE.Mesh>(null);
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(18.6, 8.9, 220, 8);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Deep pleats, slightly gathered towards the hem
      const gather = 1 + (0.5 - (y + 4.45) / 8.9) * 0.25;
      pos.setZ(i, Math.sin(x * 3.4) * 0.2 * gather + Math.sin(x * 1.1 + 0.7) * 0.08);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(() => {
    const t = smooth(range(journey.progress, 0.83, 0.94));
    if (ref.current) ref.current.position.y = BASE + 1.1 + 4.45 + t * 9.2;
  });
  return <mesh ref={ref} geometry={geom} position={[0, 6.15, -47.7]} material={m.curtain} />;
}

// --- Sketchfab props on stage (CC Attribution, credited in the footer) ------

function useProp(url: string, targetSize: number) {
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  return useMemo(() => {
    const obj = gltf.scene.clone(true);
    const b = new THREE.Box3().setFromObject(obj);
    const size = b.getSize(new THREE.Vector3());
    obj.scale.setScalar(targetSize / Math.max(size.x, size.y, size.z));
    const b2 = new THREE.Box3().setFromObject(obj);
    const c = b2.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, -b2.min.y, -c.z);
    const g = new THREE.Group();
    g.add(obj);
    return g;
  }, [gltf, targetSize]);
}

function StageProps({ m }: { m: Mats }) {
  const harmonium = useProp("/models/harmonium.glb", 0.9);
  const sitar = useProp("/models/sitar.glb", 1.25);
  const top = BASE + 1.1;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, top + 0.01, -51.2]} material={m.curtain}>
        <planeGeometry args={[6.4, 4]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, top + 0.015, -51.2]}>
        <planeGeometry args={[5.6, 3.2]} />
        <meshStandardMaterial color={C.ivory} roughness={0.95} />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, top + 0.22, -52.6]} rotation-z={Math.PI / 2} material={m.seat}>
          <cylinderGeometry args={[0.2, 0.2, 0.9, 24]} />
        </mesh>
      ))}
      <primitive object={harmonium} position={[-0.9, top + 0.02, -50.6]} rotation-y={Math.PI / 2} />
      <primitive object={sitar} position={[1.2, top + 0.02, -51.4]} rotation-y={-0.5} />
    </group>
  );
}

// --- canvas textures ----------------------------------------------------------

type Textures = {
  sign: THREE.Texture;
  screen: THREE.Texture;
  portrait: THREE.Texture;
  year: THREE.Texture;
  words: THREE.Texture;
  jaali: THREE.Texture;
  glazing: THREE.Texture;
};

function useTextures(): Textures | null {
  const [tex, setTex] = useState<Textures | null>(null);
  useEffect(() => {
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      setTex({
        sign: facadeSign(),
        screen: stageScreen(),
        portrait: foyerPanel("portrait"),
        year: foyerPanel("year"),
        words: foyerPanel("words"),
        jaali: jaali(),
        glazing: glazing(),
      });
    });
    return () => {
      alive = false;
    };
  }, []);
  return tex;
}

// --- the whole scene ----------------------------------------------------------

function World({ lite, tex, onReady }: { lite: boolean; tex: Textures; onReady: () => void }) {
  const m = useMaterials(lite);
  const ready = useRef(false);
  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });
  return (
    <>
      <Sky lite={lite} />
      <Exterior lite={lite} m={m} tex={tex} />
      <Doors m={m} />
      <Foyer m={m} tex={tex} />
      <Hall m={m} tex={tex} lite={lite} />
      <TargetFix />
    </>
  );
}

export default function Scene({
  quality,
  reduceMotion,
  onReady,
}: {
  quality: Quality;
  reduceMotion: boolean;
  onReady: () => void;
}) {
  const tex = useTextures();
  const lite = quality === "lite";
  return (
    <>
      <CameraRig reduceMotion={reduceMotion} />
      {tex && (
        <Suspense fallback={null}>
          <World lite={lite} tex={tex} onReady={onReady} />
        </Suspense>
      )}
    </>
  );
}
