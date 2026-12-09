import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

// "2024" ou "2024-06" (les guillemets sont inutiles dans le YAML)
const date = z.coerce.string().regex(/^\d{4}(-\d{2})?$/, 'Format attendu : 2024 ou 2024-06');
const list = z.array(z.string()).nullish();

// rubriques des pages détaillées : toutes optionnelles, une rubrique vide n'est pas affichée
const detail = {
  context: z.string().nullish(), // Contexte
  mission: z.string().nullish(), // Mission
  did: list, //                     Ce que j'ai fait (sinon : les points)
  results: list, //                 Résultats
  learned: list, //                 Ce que j'ai appris
};
const links = z.array(z.object({ label: z.string(), url: z.url() })).default([]);

const projectText = z.object({
  title: z.string(),
  tagline: z.string(),
  points: z.array(z.string()),
  ...detail,
});

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      status: z.enum(['done', 'wip']),
      motif: z.enum(['suspects', 'voix', 'panneaux', 'village', 'terrain', 'kanban']).nullish(),
      color: z.enum(['bleu', 'rouge', 'jaune', 'noir', 'blanc']).default('rouge'),
      stack: z.array(z.string()),
      // champs optionnels : vides, l'affiche reste composée en papier découpé
      github: z.url().nullish(),
      demo: z.url().nullish(),
      image: image().nullish(),
      video: z.string().nullish(),
      links,
      fr: projectText,
      en: projectText,
    }),
});

// dans les points, un nombre entre crochets ([450]) devient un compteur animé
const experienceText = z.object({ role: z.string(), points: z.array(z.string()), ...detail });
const localized = z.object({ fr: z.string(), en: z.string() });

const experiences = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/experiences' }),
  schema: z.object({
    track: z.enum(['school', 'tech', 'business']),
    start: date,
    end: date.nullish(),
    org: z.string(),
    place: z.string().nullish(),
    stack: z.array(z.string()).default([]),
    video: z.string().nullish(), // ex. /videos/velotech.mp4 (fichier dans public/videos/)
    // extraits YouTube ; poster = une photo du dossier de l'expérience
    videos: z
      .array(z.object({ youtube: z.string().regex(/^[\w-]{11}$/), poster: z.string(), start: z.number().default(0), end: z.number().nullish(), title: localized }))
      .default([]),
    links,
    // fichiers dans src/assets/experiences/<nom du fichier YAML>/ ; absents = rien ne s'affiche
    photos: z
      .array(z.object({ src: z.string(), caption: localized.nullish(), alt: localized.nullish() }))
      .max(3)
      .default([]),
    fr: experienceText,
    en: experienceText,
  }),
});

// un seul fichier, une liste ; un fichier vide (ou tout en commentaires) donne une collection vide
const text = z.union([z.string(), localized]);
const recommandations = defineCollection({
  loader: file('src/content/recommandations.yaml', {
    parser: (src) => ((parse(src) ?? []) as Record<string, unknown>[]).map((r, i) => ({ id: String(i + 1), ...r })),
  }),
  schema: z.object({
    citation: text,
    nom: z.string(),
    poste: text.nullish(),
    entreprise: z.string().nullish(),
    linkedin: z.url().nullish(),
  }),
});

// liens personnalisés ?pour=<clé> : une entrée par clé
const entreprises = defineCollection({
  loader: file('src/content/entreprises.yaml', { parser: (src) => parse(src) ?? {} }),
  schema: z.object({ nom: z.string(), projets: z.array(z.string()).default([]) }),
});

export const collections = { projects, experiences, recommandations, entreprises };
