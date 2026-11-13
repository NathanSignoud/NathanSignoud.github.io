/** Barre de pellicule : progression, timecode (24 images par seconde) et chapitre en cours. */
export function initProgress() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  if (!bar) return;
  const fill = bar.querySelector<HTMLElement>('[data-progress-fill]')!;
  const tc = bar.querySelector<HTMLElement>('[data-progress-tc]')!;
  const chapter = bar.querySelector<HTMLElement>('[data-progress-chapter]')!;
  const sections = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  // le film entier dure 8 minutes à l'écran : un repère, pas une mesure
  const FILM = 8 * 60 * 24;
  const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');
  let queued = false;

  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    fill.style.transform = `scaleX(${p})`;
    bar.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    const f = p * FILM;
    tc.textContent = `${pad(f / 86400)}:${pad((f / 1440) % 60)}:${pad((f / 24) % 60)}:${pad(f % 24)}`;
    const current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.5).pop();
    const name = current?.dataset.chapter ?? sections[0]?.dataset.chapter ?? '';
    if (chapter.textContent !== name) chapter.textContent = name;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}
