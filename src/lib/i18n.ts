import fr from '../i18n/fr.json';
import en from '../i18n/en.json';

export type Lang = 'fr' | 'en';
export type Dict = typeof fr;

export const dicts: Record<Lang, Dict> = { fr, en };
export const other = (lang: Lang): Lang => (lang === 'fr' ? 'en' : 'fr');

export const root = (lang: Lang) => (lang === 'fr' ? '/' : '/en/');
export const shortPath = (lang: Lang) => (lang === 'fr' ? '/version-courte/' : '/en/short/');
/** Nom de l'image de partage d'une page, générée par src/pages/og/[key].png.ts. */
export const ogKey = (lang: Lang, kind: 'accueil' | 'courte' | 'parcours' | 'projet', slug?: string) =>
  [kind, slug, lang].filter(Boolean).join('-');
export const experiencePath =(lang: Lang, slug: string) =>
  lang === 'fr' ? `/parcours/${slug}/` : `/en/experience/${slug}/`;
export const projectPath = (lang: Lang, slug: string) =>
  lang === 'fr' ? `/projets/${slug}/` : `/en/projects/${slug}/`;

const parse = (d: string) => {
  const [y, m] = d.split('-').map(Number);
  return { y, m };
};

/** « Juin → août 2024 », « Sept. 2023 → mai 2025 », « 2021 → 2027 », « 2026 ». */
export function formatRange(lang: Lang, start: string, end?: string | null) {
  const { months, now } = dicts[lang].timeline;
  const a = parse(start);
  const b = end ? parse(end) : null;
  const one = (d: { y: number; m?: number }) => (d.m ? `${months[d.m - 1]} ${d.y}` : String(d.y));
  let s: string;
  if (!b) s = `${one(a)} → ${now}`;
  else if (start === end) s = one(a);
  else if (a.m && b.m && a.y === b.y) s = `${months[a.m - 1]} → ${one(b)}`;
  else s = `${one(a)} → ${one(b)}`;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Mois écoulés depuis janvier 2021 : sert à placer les clips sur la timeline. */
export const TIMELINE_START = 2021;
export const monthIndex = (d: string, edge: 'start' | 'end') => {
  const { y, m } = parse(d);
  return (y - TIMELINE_START) * 12 + (m ? m - 1 : edge === 'start' ? 0 : 11);
};
