import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { cutCirclePath } from '../../lib/paper';
import { dicts, ogKey, type Lang } from '../../lib/i18n';
import profile from '../../data/profile.json';

// Images de partage (1200 × 630), une par page, générées à la construction du site :
// une affiche en papier découpé avec le titre de la page.
const W = 1200, H = 630;
const hex = { bleu: '#1b3fcf', rouge: '#dc2227', jaune: '#ffd21f', blanc: '#fafaf5', noir: '#0d0d0d' } as const;
type Ink = keyof typeof hex;
type Poster = { label: string; title: string; bg: Ink; disc: Ink; lang: Lang };

export const getStaticPaths: GetStaticPaths = async () => {
  const experiences = await getCollection('experiences');
  const projects = await getCollection('projects');
  const trackDisc = { school: 'jaune', tech: 'blanc', business: 'rouge' } as const;
  const pages: { key: string; poster: Poster }[] = [];
  for (const lang of ['fr', 'en'] as const) {
    const t = dicts[lang];
    pages.push({ key: ogKey(lang, 'accueil'), poster: { label: t.opening.kicker, title: profile.name, bg: 'bleu', disc: 'jaune', lang } });
    pages.push({ key: ogKey(lang, 'courte'), poster: { label: profile.name, title: t.short.kicker, bg: 'jaune', disc: 'bleu', lang } });
    for (const e of experiences)
      pages.push({ key: ogKey(lang, 'parcours', e.id), poster: { label: profile.name, title: e.data.org, bg: 'noir', disc: trackDisc[e.data.track], lang } });
    for (const p of projects)
      pages.push({ key: ogKey(lang, 'projet', p.id), poster: { label: profile.name, title: p.data[lang].title, bg: p.data.color, disc: p.data.color === 'jaune' ? 'rouge' : p.data.color === 'blanc' ? 'bleu' : 'jaune', lang } });
  }
  return pages.map(({ key, poster }) => ({ params: { key }, props: poster }));
};

const font = (weight: number) => readFile(join(process.cwd(), `node_modules/@fontsource/jost/files/jost-latin-${weight}-normal.woff`));
const fonts = Promise.all([font(600), font(800)]);

// satori prend un arbre façon React : { type, props: { style, children } }
const el = (type: string, props: Record<string, unknown>, children?: unknown) => ({ type, props: { ...props, children } });
const strip = (text: string, top: number, deg: number, bg: string, ink: string) =>
  el('div', {
    style: {
      position: 'absolute', left: -150, top, width: 1500, height: 54, display: 'flex', alignItems: 'center', gap: 60, paddingLeft: 40,
      background: bg, color: ink, transform: `rotate(${deg}deg)`, fontSize: 22, fontWeight: 600, letterSpacing: 2,
    },
  }, Array.from({ length: 7 }, () => el('div', { style: { display: 'flex', flexShrink: 0, whiteSpace: 'nowrap' } }, text.toUpperCase())));

export const GET: APIRoute = async ({ props }) => {
  const { label, title, bg, disc, lang } = props as Poster;
  const t = dicts[lang].opening;
  const ink = bg === 'jaune' || bg === 'blanc' ? hex.noir : hex.blanc;
  // les titres longs passent en plus petit pour tenir sur trois lignes au plus
  const size = title.length > 46 ? 62 : title.length > 30 ? 78 : title.length > 16 ? 100 : 150;
  const seed = [...title].reduce((s, c) => s + c.charCodeAt(0), 0);

  const tree = el('div', { style: { width: W, height: H, display: 'flex', position: 'relative', background: hex[bg], color: ink, fontFamily: 'Jost' } }, [
    el('svg', { width: 340, height: 340, viewBox: '0 0 100 100', style: { position: 'absolute', right: 50, top: -90 } },
      el('path', { d: cutCirclePath(seed, 48, 90, 0.9), fill: hex[disc] })),
    strip(t.stripA, 520, -4, bg === 'blanc' ? hex.noir : hex.blanc, bg === 'blanc' ? hex.blanc : hex.noir),
    strip(t.stripB, 560, 2.5, bg === 'rouge' ? hex.noir : hex.rouge, hex.blanc),
    el('div', { style: { position: 'absolute', left: 70, top: 56, width: 1060, height: 414, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' } }, [
      el('div', { style: { display: 'flex', fontSize: 34, fontWeight: 600 } }, label),
      el('div', { style: { display: 'flex', fontSize: size, fontWeight: 800, lineHeight: 0.9, letterSpacing: -size * 0.03, textTransform: 'uppercase' } }, title),
    ]),
  ]);

  const [f600, f800] = await fonts;
  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: W, height: H,
    fonts: [{ name: 'Jost', data: f600, weight: 600, style: 'normal' }, { name: 'Jost', data: f800, weight: 800, style: 'normal' }],
  });
  const png = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
