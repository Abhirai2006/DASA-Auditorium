"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { journey, range, smooth } from "./store";
import { facadeSign, fontsReady, foyerPanel, paving, stageScreen } from "./textures";
import { stucco } from "./textures-extra";
import type { Quality } from "./quality";

// ---------------------------------------------------------------------------
// A stylised DASA, built in code. Not the real building: an interpretation in
// the content pack's palette, to be swapped for the architect's model later.
//
// Layout along -z (metres):  plaza (+z) | arcade facade z=0 | loggia + doors z=-4
//   | foyer to z=-18 | hall to z=-58 with the stage at the far end.
// ---------------------------------------------------------------------------

const C = {
  terracotta: "#C37547",
  terracottaDeep: "#9E5530",
  curtain: "#7A2E17",
  olive: "#413A1C",
  taupe: "#776B58",
  charcoal: "#292A2B",
  ivory: "#F3EEE5",
  sand: "#B89A72",
  glow: "#FFC98A",
};

const FACADE_W = 44;
const ARCH_W = 3.4;
const ARCH_H = 6.9;
const ARCH_X = [-16.2, -10.8, -5.4, 0, 5.4, 10.8, 16.2];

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

// --- camera path ------------------------------------------------------------

type Key = { p: number; pos: [number, number, number]; look: [number, number, number] };
const KEYS: Key[] = [
  { p: 0.0, pos: [0, 2.3, 40], look: [0, 6.4, 0] },
  { p: 0.12, pos: [0, 2.0, 26], look: [0, 6.0, 0] },
  { p: 0.24, pos: [0, 1.85, 9.5], look: [0, 3.6, -4] },
  { p: 0.34, pos: [0, 1.75, 0.6], look: [0, 2.3, -8] },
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
    // Map journey progress to curve parameter so each key lands at its progress.
    const toU = (p: number) => {
      for (let i = 0; i < KEYS.length - 1; i++) {
        const a = KEYS[i];
        const b = KEYS[i + 1];
        if (p <= b.p) {
          const t = (p - a.p) / (b.p - a.p);
          return (i + t) / (KEYS.length - 1);
        }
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
    // Portrait screens get a wider lens so the facade still fits.
    const fov = size.width / size.height < 0.8 ? 64 : 48;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const u = path.toU(journey.progress);
    path.pos.getPoint(u, camera.position);
    path.look.getPoint(u, look);
    // On portrait screens, start further back outside so the facade fits.
    if (size.width / size.height < 0.8) {
      const extra = (1 - smooth(range(journey.progress, 0, 0.26))) * 26;
      camera.position.z += extra;
      camera.position.y += extra * 0.1;
    }
    // Ease the pointer look-around so it never jerks.
    pointer.current.x += (journey.pointer.x - pointer.current.x) * 0.05;
    pointer.current.y += (journey.pointer.y - pointer.current.y) * 0.05;
    look.x += pointer.current.x * 1.4;
    look.y += pointer.current.y * 0.7;
    if (!reduceMotion) camera.position.y += Math.sin(state.clock.elapsedTime * 0.8) * 0.025;
    camera.lookAt(look);
  });
  return null;
}

// --- sky & atmosphere -------------------------------------------------------

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {},
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y, -0.2, 1.0);
            vec3 horizon = vec3(0.93, 0.62, 0.43);
            vec3 mid = vec3(0.46, 0.30, 0.27);
            vec3 top = vec3(0.10, 0.10, 0.15);
            vec3 col = mix(horizon, mid, smoothstep(0.0, 0.18, h));
            col = mix(col, top, smoothstep(0.15, 0.7, h));
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    []
  );
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 500;
    const arr = new Float32Array(n * 3);
    // Seeded, so the sky is the same on every visit.
    const rnd = (k: number) => ((Math.sin(k * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    for (let i = 0; i < n; i++) {
      const theta = rnd(i * 2) * Math.PI * 2;
      const y = 0.35 + rnd(i * 2 + 1) * 0.65;
      const r = Math.sqrt(1 - y * y);
      arr.set([Math.cos(theta) * r * 280, y * 280, Math.sin(theta) * r * 280], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh material={mat}>
        <sphereGeometry args={[300, 32, 16]} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial color="#F3EEE5" size={1.1} sizeAttenuation={false} transparent opacity={0.7} fog={false} />
      </points>
    </group>
  );
}

// --- exterior ---------------------------------------------------------------

function Exterior({ lite, tex }: { lite: boolean; tex: Textures }) {
  const arcade = useMemo(() => {
    const s = rectShape(FACADE_W, 9);
    ARCH_X.forEach((x) => s.holes.push(archHole(x, ARCH_W, ARCH_H)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -1);
    return g;
  }, []);

  const loggiaBack = useMemo(() => {
    const s = rectShape(FACADE_W - 1, 9);
    s.holes.push(rectHole(0, 0.02, 3.0, 4.6));
    return new THREE.ShapeGeometry(s);
  }, []);

  const trees = useMemo(() => {
    const out: { x: number; z: number; s: number }[] = [];
    const rand = (i: number) => ((Math.sin(i * 91.7) * 43758.5453) % 1 + 1) % 1;
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      out.push({ x: side * (26 + rand(i) * 12), z: -6 + rand(i + 3) * 40, s: 0.8 + rand(i + 7) * 0.7 });
    }
    return out;
  }, []);

  const lampZ = lite ? [8, 20] : [7, 14, 21, 28];

  return (
    <group>
      {/* Plaza */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 10]}>
        <planeGeometry args={[220, 160]} />
        <meshStandardMaterial map={tex.paving} color="#B9A182" roughness={0.9} />
      </mesh>
      {/* Front steps */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.2, 2.1 - i * 0.6]}>
          <boxGeometry args={[FACADE_W + 2 - i * 0.6, 0.2 + i * 0.0, 1.8 - i * 0.6 + 1.2]} />
          <meshStandardMaterial color="#B49A78" roughness={0.85} />
        </mesh>
      ))}

      {/* Arcade facade */}
      <mesh geometry={arcade} position={[0, 0.6, 0]}>
        <meshStandardMaterial color={C.terracotta} map={tex.stucco} roughness={0.92} />
      </mesh>
      {/* Pilaster caps: small sandstone blocks where each arch springs */}
      {ARCH_X.map((x) => (
        <group key={x}>
          <mesh position={[x - ARCH_W / 2 - 0.25, 0.6 + ARCH_H - ARCH_W / 2, 0.06]}>
            <boxGeometry args={[0.5, 0.22, 0.14]} />
            <meshStandardMaterial color={C.sand} roughness={0.8} />
          </mesh>
          <mesh position={[x + ARCH_W / 2 + 0.25, 0.6 + ARCH_H - ARCH_W / 2, 0.06]}>
            <boxGeometry args={[0.5, 0.22, 0.14]} />
            <meshStandardMaterial color={C.sand} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Upper band with lettering, and the olive cornice */}
      <mesh position={[0, 11.2, -0.7]}>
        <boxGeometry args={[FACADE_W, 3.2, 1.4]} />
        <meshStandardMaterial color={C.sand} map={tex.stucco} roughness={0.9} />
      </mesh>
      <mesh position={[0, 11.2, 0.02]}>
        <planeGeometry args={[26, 3.25]} />
        <meshBasicMaterial map={tex.sign} transparent toneMapped={false} color="#FFF4E6" />
      </mesh>
      <mesh position={[0, 13.1, -0.6]}>
        <boxGeometry args={[FACADE_W + 1.6, 0.6, 2.2]} />
        <meshStandardMaterial color={C.olive} roughness={0.8} />
      </mesh>

      {/* Loggia behind the arches: floor, ceiling and a back wall with glowing glass */}
      <mesh position={[0, 0.61, -2.5]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[FACADE_W - 1, 3]} />
        <meshStandardMaterial color="#8C7860" roughness={0.6} />
      </mesh>
      <mesh position={[0, 7.4, -2.5]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[FACADE_W - 1, 3]} />
        <meshStandardMaterial color="#6B4A35" roughness={0.9} />
      </mesh>
      <mesh geometry={loggiaBack} position={[0, 0.6, -4]}>
        <meshStandardMaterial color="#D9CBB4" map={tex.stucco} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {ARCH_X.filter((x) => x !== 0).map((x) => (
        <mesh key={x} position={[x, 3.9, -3.97]}>
          <planeGeometry args={[2.4, 5.2]} />
          <meshBasicMaterial color={new THREE.Color("#E9A866").multiplyScalar(1.05)} toneMapped={false} />
        </mesh>
      ))}

      {/* The fly tower rising behind: gives the silhouette of a real auditorium */}
      <mesh position={[0, 18.8, -38]}>
        <boxGeometry args={[30.5, 4.4, 41]} />
        <meshStandardMaterial color="#A9603A" map={tex.stucco} roughness={0.95} />
      </mesh>
      <mesh position={[0, 21.2, -38]}>
        <boxGeometry args={[31.5, 0.5, 42]} />
        <meshStandardMaterial color={C.olive} roughness={0.8} />
      </mesh>

      {/* Path lamps */}
      {lampZ.flatMap((z) =>
        [-4.2, 4.2].map((x) => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 1.8, 0]}>
              <cylinderGeometry args={[0.06, 0.09, 3.6, 8]} />
              <meshStandardMaterial color={C.charcoal} roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 3.75, 0]}>
              <sphereGeometry args={[0.24, 16, 12]} />
              <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(3)} toneMapped={false} />
            </mesh>
          </group>
        ))
      )}
      {!lite &&
        lampZ.slice(0, 2).map((z) => (
          <pointLight key={z} position={[0, 3.6, z]} color={C.glow} intensity={18} distance={16} decay={1.6} />
        ))}

      {/* Trees: simple, stylised canopies */}
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.18, 0.28, 3.2, 6]} />
            <meshStandardMaterial color="#3B2E22" roughness={1} />
          </mesh>
          {[
            [0, 4.4, 0, 2.2],
            [1.1, 3.8, 0.4, 1.5],
            [-1, 3.9, -0.3, 1.6],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color={j ? "#4B4A26" : "#413A1C"} roughness={1} flatShading />
            </mesh>
          ))}
        </group>
      ))}

      {/* Warm uplights washing the facade */}
      <spotLight position={[-9, 0.5, 9]} target-position={[-9, 7, 0]} angle={0.7} penumbra={0.8} intensity={lite ? 60 : 90} distance={30} color="#FFB57A" />
      <spotLight position={[9, 0.5, 9]} target-position={[9, 7, 0]} angle={0.7} penumbra={0.8} intensity={lite ? 60 : 90} distance={30} color="#FFB57A" />
    </group>
  );
}

/** R3F doesn't add spotlight targets to the scene; make sure they update. */
function TargetFix() {
  const { scene } = useThree();
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.SpotLight).isSpotLight) {
        const s = o as THREE.SpotLight;
        if (!s.target.parent) scene.add(s.target);
      }
    });
  }, [scene]);
  return null;
}

// --- doors ------------------------------------------------------------------

function Doors() {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame(() => {
    const t = smooth(range(journey.progress, 0.26, 0.335));
    const a = t * Math.PI * 0.58;
    if (left.current) left.current.rotation.y = a;
    if (right.current) right.current.rotation.y = -a;
  });
  const leaf = (
    <>
      <mesh position={[0.75, 2.3, 0]}>
        <boxGeometry args={[1.5, 4.6, 0.1]} />
        <meshStandardMaterial color={C.olive} roughness={0.55} />
      </mesh>
      <mesh position={[0.75, 2.3, 0.06]}>
        <boxGeometry args={[1.1, 4.0, 0.02]} />
        <meshStandardMaterial color="#56502E" roughness={0.6} />
      </mesh>
    </>
  );
  return (
    <group position={[0, 0.6, -4.02]}>
      <group ref={left} position={[-1.5, 0, 0]}>
        {leaf}
        <mesh position={[1.32, 2.3, 0.12]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#C9A060" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      <group ref={right} position={[1.5, 0, 0]} scale-x={-1}>
        {leaf}
        <mesh position={[1.32, 2.3, 0.12]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#C9A060" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

// --- foyer ------------------------------------------------------------------

function Foyer({ tex }: { tex: Textures }) {
  const len = 14; // z -4 → -18
  const steps = 6;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.6, -11]}>
        <planeGeometry args={[12, len]} />
        <meshStandardMaterial color="#5A4A3A" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 7, -11]}>
        <planeGeometry args={[12, len]} />
        <meshStandardMaterial color="#2F2A22" roughness={0.9} />
      </mesh>
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 3.8, -11]} rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2}>
          <planeGeometry args={[len, 6.4]} />
          <meshStandardMaterial color="#E2D5C0" map={tex.stucco} roughness={0.95} />
        </mesh>
      ))}
      {/* Ceiling light strip */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, 6.95, -5.5 - i * 2.2]}>
          <boxGeometry args={[3, 0.04, 0.5]} />
          <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(2.2)} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 6, -8]} color={C.glow} intensity={22} distance={14} decay={1.5} />
      <pointLight position={[0, 6, -15]} color={C.glow} intensity={18} distance={14} decay={1.5} />

      {/* Framed panels about the legacy */}
      {(
        [
          [-5.95, -8, tex.portrait, Math.PI / 2],
          [-5.95, -12.5, tex.year, Math.PI / 2],
          [5.95, -9.5, tex.words, -Math.PI / 2],
        ] as const
      ).map(([x, z, map, ry], i) => (
        <group key={i} position={[x, 3.5, z]} rotation-y={ry}>
          <mesh position={[0, 0, -0.03]}>
            <boxGeometry args={[2.6, 3.4, 0.06]} />
            <meshStandardMaterial color={C.charcoal} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.3, 3.06]} />
            <meshStandardMaterial map={map} roughness={0.8} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.18} />
          </mesh>
        </group>
      ))}

      {/* Steps up to the back of the hall */}
      {Array.from({ length: steps }).map((_, i) => (
        <mesh key={i} position={[0, 0.6 + (i + 1) * 0.2, -14.3 - i * 0.62]}>
          <boxGeometry args={[4.4, (i + 1) * 0.4, 0.62]} />
          <meshStandardMaterial color="#4A3D31" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

// --- hall ---------------------------------------------------------------------

const STAGE_Z = -46.5; // seating centre (front edge of the stage)
const RAKE = 0.16;

function useSeats() {
  return useMemo(() => {
    const seats: THREE.Matrix4[] = [];
    const rows: { r: number; y: number; theta: number }[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const r = 5 + i * 1.08;
      const y = 0.6 + Math.max(0, r - 5) * RAKE;
      const theta = Math.min(0.95, Math.asin(Math.min(1, 13.4 / r)));
      rows.push({ r, y, theta });
      const arc = r * theta;
      const n = Math.floor((arc - 0.8) / 0.68);
      for (let s = 0; s <= n; s++) {
        for (const side of [-1, 1]) {
          const a = side * (0.8 / r + (s * 0.68) / r);
          if (Math.abs(a) > theta) continue;
          dummy.position.set(Math.sin(a) * r, y, STAGE_Z + Math.cos(a) * r);
          dummy.rotation.set(0, a, 0);
          dummy.updateMatrix();
          seats.push(dummy.matrix.clone());
        }
      }
    }
    return { seats, rows };
  }, []);
}

function Seats() {
  const { seats, rows } = useSeats();
  const ref = useRef<THREE.InstancedMesh>(null);
  const geom = useMemo(() => {
    const cushion = new THREE.BoxGeometry(0.52, 0.12, 0.46);
    cushion.translate(0, 0.46, 0);
    const back = new THREE.BoxGeometry(0.52, 0.66, 0.09);
    back.translate(0, 0.78, 0.22);
    return mergeGeometries([cushion, back]);
  }, []);

  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const col = new THREE.Color();
    seats.forEach((mat, i) => {
      m.setMatrixAt(i, mat);
      col.set(C.terracottaDeep).offsetHSL(0, 0, (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.04 - 0.02);
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    // Bounds were measured before the instances existed; without this the
    // whole set is culled as "off screen".
    m.computeBoundingSphere();
  }, [seats]);

  // Terraced floor under each row
  const terraces = useMemo(
    () =>
      rows.map((row) => {
        const g = new THREE.RingGeometry(row.r - 0.56, row.r + 0.56, 40, 1, Math.PI / 2 - row.theta - 0.05, row.theta * 2 + 0.1);
        g.rotateX(Math.PI / 2); // ring's +y becomes +z: the side facing away from the stage
        return { g, y: row.y };
      }),
    [rows]
  );

  // Little step lights along the centre aisle
  const aisle = useMemo(() => rows.map((row) => new THREE.Vector3(0.62, row.y + 0.04, STAGE_Z + row.r)), [rows]);

  return (
    <group>
      <instancedMesh ref={ref} args={[geom, undefined, seats.length]}>
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
      {terraces.map((t, i) => (
        <mesh key={i} geometry={t.g} position={[0, t.y, STAGE_Z]}>
          <meshStandardMaterial color="#3A332B" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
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

export const SEAT_COUNT_NOTE = "≈400 seats, matching the content pack's approximate capacity";

function Hall({ tex, lite }: { tex: Textures; lite: boolean }) {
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
    return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false });
  }, []);

  const finsRef = useRef<THREE.InstancedMesh>(null);
  const finCount = 2 * 12;
  useEffect(() => {
    const m = finsRef.current;
    if (!m) return;
    const d = new THREE.Object3D();
    let i = 0;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        d.position.set(side * 14.6, 7.6, -21 - k * 2.2);
        d.updateMatrix();
        m.setMatrixAt(i++, d.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, []);

  const starsRef = useRef<THREE.InstancedMesh>(null);
  const starCount = lite ? 60 : 140;
  useEffect(() => {
    const m = starsRef.current;
    if (!m) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const rx = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const rz = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      d.position.set(-13 + rx * 26, 15.9, -19 - rz * 27);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [starCount]);

  // House lights dim and stage lights rise as the curtain goes up.
  const house = useRef<THREE.PointLight[]>([]);
  const beams = useRef<THREE.MeshBasicMaterial[]>([]);
  const spot = useRef<THREE.SpotLight>(null);
  useFrame(() => {
    const p = journey.progress;
    const enter = smooth(range(p, 0.5, 0.6));
    const show = smooth(range(p, 0.82, 0.95));
    house.current.forEach((l) => l && (l.intensity = 40 * enter * (1 - 0.65 * show)));
    beams.current.forEach((b) => b && (b.opacity = 0.05 * show));
    if (spot.current) spot.current.intensity = 400 * show;
  });

  return (
    <group>
      {/* Floor, walls, ceiling */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.6, -38]}>
        <planeGeometry args={[30, 40]} />
        <meshStandardMaterial color="#2E2822" roughness={0.8} />
      </mesh>
      {[-15, 15].map((x) => (
        <mesh key={x} position={[x, 8.6, -38]} rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2}>
          <planeGeometry args={[40, 16]} />
          <meshStandardMaterial color="#5B4636" map={tex.stucco} roughness={0.95} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} position={[0, 16.4, -38]}>
        <planeGeometry args={[30, 40]} />
        <meshStandardMaterial color="#1E1C1A" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 3.0, -21.4]}>
        <planeGeometry args={[30, 6.8]} />
        <meshStandardMaterial color="#3A332B" roughness={0.85} />
      </mesh>
      <mesh geometry={backWall} position={[0, 0.6, -18]}>
        <meshStandardMaterial color="#5B4636" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {/* Acoustic fins along the side walls */}
      <instancedMesh ref={finsRef} args={[undefined, undefined, finCount]}>
        <boxGeometry args={[0.5, 13, 0.7]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.85} />
      </instancedMesh>
      {/* Ceiling downlights, like a night sky */}
      <instancedMesh ref={starsRef} args={[undefined, undefined, starCount]}>
        <sphereGeometry args={[0.07, 6, 4]} />
        <meshBasicMaterial color={new THREE.Color(C.glow).multiplyScalar(2.5)} toneMapped={false} />
      </instancedMesh>

      <Seats />

      {/* Stage */}
      <mesh position={[0, 0.6 + 0.55, -52.5]}>
        <boxGeometry args={[22, 1.1, 11]} />
        <meshStandardMaterial color="#2A221B" roughness={0.6} />
      </mesh>
      <mesh geometry={proscenium} position={[0, 0.6, -47.4]}>
        <meshStandardMaterial color={C.terracotta} map={tex.stucco} roughness={0.9} />
      </mesh>
      <mesh position={[0, 8.6, -57.95]}>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#1A1512" roughness={1} />
      </mesh>
      <mesh position={[0, 6.4, -57.8]}>
        <planeGeometry args={[15, 7.5]} />
        <meshBasicMaterial map={tex.screen} toneMapped={false} color="#C9C2BA" />
      </mesh>
      <Curtain />
      <Suspense fallback={null}>
        <StageProps />
      </Suspense>

      {/* Lights */}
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
        angle={0.32}
        penumbra={0.6}
        intensity={0}
        distance={40}
        color="#FFE2BC"
      />
      {/* Visible light beams */}
      {[-5, 0, 5].map((x, i) => (
        <mesh key={x} position={[x * 0.6, 9.2, -46]} rotation-x={0.5} rotation-z={-x * 0.045}>
          <coneGeometry args={[2.3, 14, 24, 1, true]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) beams.current[i] = m;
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

function Curtain() {
  const ref = useRef<THREE.Mesh>(null);
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(18.6, 8.9, 160, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 3.1) * 0.16 + Math.sin(x * 1.3) * 0.06);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(() => {
    const t = smooth(range(journey.progress, 0.83, 0.94));
    if (ref.current) ref.current.position.y = 0.6 + 1.1 + 4.45 + t * 9.2;
  });
  return (
    <mesh ref={ref} geometry={geom} position={[0, 6.15, -47.7]}>
      <meshStandardMaterial color={C.curtain} roughness={0.75} />
    </mesh>
  );
}

// --- Sketchfab props on stage (CC Attribution, credited in the footer) ------

function useProp(url: string, targetSize: number) {
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  return useMemo(() => {
    const obj = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const s = targetSize / Math.max(size.x, size.y, size.z);
    obj.scale.setScalar(s);
    const box2 = new THREE.Box3().setFromObject(obj);
    const c = box2.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, -box2.min.y, -c.z);
    const g = new THREE.Group();
    g.add(obj);
    return g;
  }, [gltf, targetSize]);
}

function StageProps() {
  const harmonium = useProp("/models/harmonium.glb", 0.9);
  const sitar = useProp("/models/sitar.glb", 1.25);
  const stageTop = 0.6 + 1.1;
  return (
    <group>
      {/* A low baithak: rug and bolsters, the setting for a Hindustani concert */}
      <mesh rotation-x={-Math.PI / 2} position={[0, stageTop + 0.01, -51.2]}>
        <planeGeometry args={[6.4, 4]} />
        <meshStandardMaterial color="#8A3A1E" roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, stageTop + 0.015, -51.2]}>
        <planeGeometry args={[5.6, 3.2]} />
        <meshStandardMaterial color={C.ivory} roughness={0.95} />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, stageTop + 0.22, -52.6]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.2, 0.2, 0.9, 16]} />
          <meshStandardMaterial color={C.terracottaDeep} roughness={0.9} />
        </mesh>
      ))}
      <primitive object={harmonium} position={[-0.9, stageTop + 0.02, -50.6]} rotation-y={Math.PI / 2} />
      <primitive object={sitar} position={[1.2, stageTop + 0.02, -51.4]} rotation-y={-0.5} rotation-z={0.0} />
    </group>
  );
}

// --- lighting & atmosphere that change as you go inside ----------------------

function Atmosphere() {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const outside = useMemo(() => new THREE.Color("#7A5A4A"), []);
  const inside = useMemo(() => new THREE.Color("#1A1411"), []);
  useFrame((state) => {
    const scene = state.scene;
    if (!scene.fog) scene.fog = new THREE.Fog(outside.clone(), 30, 150);
    const t = smooth(range(journey.progress, 0.3, 0.45));
    if (hemi.current) hemi.current.intensity = 1.1 * (1 - t) + 0.25 * t;
    if (sun.current) sun.current.intensity = 1.6 * (1 - t);
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fog.color.copy(outside).lerp(inside, t);
      fog.near = 30 * (1 - t) + 18 * t;
      fog.far = 150 * (1 - t) + 70 * t;
    }
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#F5C9A0", "#3A2E22", 1.1]} />
      <directionalLight ref={sun} position={[-30, 18, 40]} intensity={1.6} color="#FFB07A" />
    </>
  );
}

// --- textures ---------------------------------------------------------------

type Textures = {
  sign: THREE.Texture;
  screen: THREE.Texture;
  portrait: THREE.Texture;
  year: THREE.Texture;
  words: THREE.Texture;
  paving: THREE.Texture;
  stucco: THREE.Texture;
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
        paving: paving(),
        stucco: stucco(8),
      });
    });
    return () => {
      alive = false;
    };
  }, []);
  return tex;
}

// --- the whole scene ----------------------------------------------------------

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
  const ready = useRef(false);
  useFrame(() => {
    if (tex && !ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <>
      <CameraRig reduceMotion={reduceMotion} />
      <Atmosphere />
      <Sky />
      {tex && (
        <>
          <Exterior lite={lite} tex={tex} />
          <Doors />
          <Foyer tex={tex} />
          <Hall tex={tex} lite={lite} />
          <TargetFix />
        </>
      )}
    </>
  );
}
