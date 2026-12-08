// Photos déposées dans src/assets/ : tant qu'un fichier manque, rien ne s'affiche à sa place.
const passions = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp,avif}', { eager: true });
const frames = import.meta.glob<{ default: ImageMetadata }>('../assets/experiences/*/*.{jpg,jpeg,png,webp,avif}', { eager: true });

/** Photo de src/assets/photos/, par son nom sans extension. */
export const photo = (name: string) =>
  Object.entries(passions).find(([path]) => path.split('/').pop()!.replace(/\.\w+$/, '') === name)?.[1].default;

/** Les photos d'une expérience qui existent vraiment dans src/assets/experiences/<slug>/. */
export const experiencePhotos = <P extends { src: string }>(slug: string, list: P[]) =>
  list.flatMap((p) => {
    const img = frames[`../assets/experiences/${slug}/${p.src}`]?.default;
    return img ? [{ ...p, img }] : [];
  });
