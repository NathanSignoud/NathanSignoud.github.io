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

/** Disque découpé, en chemin SVG (viewBox 0 0 100 100). */
export function cutCirclePath(seed: number, radius: number, points = 90, amp = 0.5) {
  const r = rng(seed), w = wobble(r, amp);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2, rad = radius + w(a);
    return `${f(50 + Math.cos(a) * rad)} ${f(50 + Math.sin(a) * rad)}`;
  });
  return `M${pts.join('L')}Z`;
}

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
