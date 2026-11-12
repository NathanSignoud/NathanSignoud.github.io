// Formes « découpées à la main » : bords légèrement irréguliers, mais déterministes
// (même graine = même découpe à chaque build, donc aucun saut entre deux visites).

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(2);

/** Ondulation lente + petit bruit : un coup de ciseaux, pas une scie. */
function wobble(r: () => number, amp: number) {
  const p1 = r() * 6.28, p2 = r() * 6.28;
  return (t: number) => (Math.sin(t * 3 + p1) * 0.55 + Math.sin(t * 7 + p2) * 0.3 + (r() - 0.5) * 0.3) * amp;
}

/** Disque découpé, en clip-path CSS (pourcentages). */
export function cutCircle(seed: number, points = 120, amp = 0.9) {
  const r = rng(seed), w = wobble(r, amp);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2, rad = 49 + w(a);
    return `${f(50 + Math.cos(a) * rad)}% ${f(50 + Math.sin(a) * rad)}%`;
  });
  return `polygon(${pts.join(',')})`;
}

/** Disque découpé centré en (cx, cy), en chemin SVG. */
export function cutCircleAt(seed: number, cx: number, cy: number, radius: number, points = 72, amp = radius * 0.02) {
  const r = rng(seed), w = wobble(r, amp);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2, rad = radius + w(a);
    return `${f(cx + Math.cos(a) * rad)} ${f(cy + Math.sin(a) * rad)}`;
  });
  return `M${pts.join('L')}Z`;
}

/** Disque découpé, en chemin SVG (viewBox 0 0 100 100). */
export const cutCirclePath = (seed: number, radius: number, points = 90, amp = 0.5) =>
  cutCircleAt(seed, 50, 50, radius, points, amp);

/** Polygone découpé : chaque arête est subdivisée puis décalée un peu, perpendiculairement. */
function jitter(seed: number, pts: [number, number][], steps: number, amp: number) {
  const r = rng(seed);
  const out: [number, number][] = [];
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    for (let s = 0; s < steps; s++) {
      const t = s / steps, j = s === 0 ? 0 : (r() - 0.5) * 2 * amp;
      out.push([x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j]);
    }
  });
  return out;
}

/** Polygone découpé, en chemin SVG. */
export const cutPath = (seed: number, pts: [number, number][], steps = 6, amp = 1) =>
  'M' + jitter(seed, pts, steps, amp).map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';

/** Polygone découpé, en clip-path CSS (points en pourcentages). */
export const cutPolygon = (seed: number, pts: [number, number][], steps = 6, amp = 0.8) =>
  `polygon(${jitter(seed, pts, steps, amp).map(([x, y]) => `${f(x)}% ${f(y)}%`).join(',')})`;

/** Rectangle découpé, en clip-path CSS. */
export const cutRect = (seed: number, inset = 1.5, amp = 0.7) =>
  cutPolygon(seed, [[inset, inset], [100 - inset, inset], [100 - inset, 100 - inset], [inset, 100 - inset]], 5, amp);

/** Bande découpée, en clip-path CSS : bords haut et bas irréguliers. */
export function cutStrip(seed: number, segments = 60, amp = 5) {
  const r = rng(seed), top = wobble(r, amp), bottom = wobble(r, amp);
  const t: string[] = [], b: string[] = [];
  for (let i = 0; i <= segments; i++) {
    const x = (i / segments) * 100, a = (i / segments) * 6.28;
    t.push(`${f(x)}% ${f(amp + top(a))}%`);
    b.push(`${f(x)}% ${f(100 - amp - bottom(a))}%`);
  }
  return `polygon(${[...t, ...b.reverse()].join(',')})`;
}
