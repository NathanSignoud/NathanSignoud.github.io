import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

// Un petit fichier JSON par entreprise de entreprises.yaml, lu par src/scripts/pour.ts.
// Les entreprises ne figurent ainsi pas dans le code source des pages.
export const getStaticPaths: GetStaticPaths = async () => {
  const known = new Set((await getCollection('projects')).map((p) => p.id));
  return (await getCollection('entreprises')).map((e) => {
    const unknown = e.data.projets.filter((p) => !known.has(p));
    if (unknown.length) console.warn(`[site] entreprises.yaml : projet(s) inconnu(s) pour « ${e.id} » : ${unknown.join(', ')}`);
    return {
      // même normalisation que côté navigateur
      params: { slug: e.id.toLowerCase().replace(/[^a-z0-9-]/g, '') },
      props: { nom: e.data.nom, projets: e.data.projets.filter((p) => known.has(p)) },
    };
  });
};

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props), { headers: { 'Content-Type': 'application/json' } });
