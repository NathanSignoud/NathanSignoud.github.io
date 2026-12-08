import { ScrollTrigger } from './motion';

/** « Copier mon email » avec retour « Copié ! », et dock qui n'apparaît qu'après l'intro. */
export function initContact() {
  document.addEventListener('click', async (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-copy]');
    if (!btn) return;
    const email = btn.dataset.copy!;
    let msg = btn.dataset.copiedLabel!;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      msg = email; // copie refusée par le navigateur : on affiche l'adresse à recopier
    }
    const parts = [btn.querySelector<HTMLElement>('[data-copy-label]'), btn.querySelector<HTMLElement>('.hint')];
    const before = parts.map((p) => p?.textContent ?? '');
    parts.forEach((p) => p && (p.textContent = msg));
    const status = btn.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
    if (status) status.textContent = msg;
    btn.classList.add('done');
    setTimeout(() => {
      parts.forEach((p, i) => p && (p.textContent = before[i]));
      if (status) status.textContent = '';
      btn.classList.remove('done');
    }, 2200);
  });

  const dock = document.querySelector<HTMLElement>('[data-dock]');
  const opening = document.querySelector<HTMLElement>('[data-opening]');
  if (!dock || !opening) return;
  // scènes qui défilent sur toute la largeur : les icônes recouvriraient leur contenu
  const wide = document.querySelectorAll('[data-trailers], [data-timeline], [data-wall]');
  const covered = () => [...wide].some((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.65 && r.bottom > innerHeight * 0.35; });
  const limit = () => ScrollTrigger.getById('a-propos')?.end ?? opening.offsetHeight * 0.6;
  const update = () => dock.classList.toggle('is-hidden', scrollY < limit() - innerHeight * 0.3 || covered());
  update();
  addEventListener('scroll', update, { passive: true });
}
