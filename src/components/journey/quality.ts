// Picks how heavy the 3D scene should be on this device.
// "full": bloom, more lights, sharper resolution. "lite": same journey, lighter.

export type Quality = "full" | "lite";

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const smallTouch = window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 500;
  if (cores <= 4 || memory <= 4) return "lite";
  if (smallTouch && cores <= 6) return "lite";
  return "full";
}
