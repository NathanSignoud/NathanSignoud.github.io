import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// "2024" ou "2024-06" (les guillemets sont inutiles dans le YAML)
const date = z.coerce.string().regex(/^\d{4}(-\d{2})?$/, 'Format attendu : 2024 ou 2024-06');

const projectText = z.object({
  title: z.string(),
  tagline: z.string(),
  context: z.string().nullish(),
  points: z.array(z.string()),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      status: z.enum(['done', 'wip']),
      motif: z.enum(['suspects', 'voix', 'panneaux']).nullish(),
      color: z.enum(['bleu', 'rouge', 'jaune', 'noir', 'blanc']).default('rouge'),
      stack: z.array(z.string()),
      // champs optionnels : vides, l'affiche reste composée en papier découpé
      github: z.url().nullish(),
      demo: z.url().nullish(),
      image: image().nullish(),
      video: z.string().nullish(),
      fr: projectText,
      en: projectText,
    }),
});

// dans les points, un nombre entre crochets ([450]) devient un compteur animé
const experienceText = z.object({ role: z.string(), points: z.array(z.string()) });
const localized = z.object({ fr: z.string(), en: z.string() });

const experiences = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/experiences' }),
  schema: z.object({
    track: z.enum(['school', 'tech', 'business']),
    start: date,
    end: date.nullish(),
    org: z.string(),
    place: z.string().nullish(),
    // fichiers dans src/assets/experiences/<nom du fichier YAML>/ ; absents = « Photo à venir »
    photos: z
      .array(z.object({ src: z.string(), caption: localized.nullish(), alt: localized.nullish() }))
      .max(3)
      .default([]),
    fr: experienceText,
    en: experienceText,
  }),
});

export const collections = { projects, experiences };
