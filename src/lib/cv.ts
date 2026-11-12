import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Le bouton « Télécharger le CV » n'apparaît que si public/cv.pdf existe. */
export const hasCv = existsSync(join(process.cwd(), 'public', 'cv.pdf'));

if (!hasCv) console.warn('[site] public/cv.pdf est absent : le bouton « Télécharger le CV » est masqué.');
