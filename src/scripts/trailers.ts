import { gsap } from './motion';

/**
 * Bandes-annonces : défilement horizontal épinglé sur ordinateur, carrousel sur téléphone.
 * Chaque panneau joue sa séquence (classe .play) quand il arrive à l'écran.
 */
export function initTrailers() {
  const root = document.querySelector<HTMLElement>('[data-trailers]');
  if (!root) return;
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // interrogatoire : la réponse s'écrit lettre par lettre (ou d'un coup en mouvement réduit)
  const box = root.querySelector<HTMLElement>('[data-answer-box]')!;
  let typing: number | undefined;
  root.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const text = btn.dataset.answer!;
      clearInterval(typing);
      if (still) { box.textContent = text; return; }
      let n = 0;
      box.textContent = '';
      typing = window.setInterval(() => {
        box.textContent = text.slice(0, ++n);
        if (n >= text.length) clearInterval(typing);
      }, 22);
    });
  });

  if (still) { panels.forEach((p) => p.classList.add('play')); return; }

  gsap.matchMedia().add({ wide: '(min-width: 861px)' }, (ctx) => {
    if (!ctx.conditions!.wide) {
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('play')), { threshold: 0.6 });
      panels.forEach((p) => io.observe(p));
      return () => io.disconnect();
    }
    const distance = () => track.scrollWidth - root.clientWidth;
    const slide = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: () => '+=' + distance() * 0.6, pin: true, scrub: 0.4, invalidateOnRefresh: true },
    });
    panels.forEach((p) => {
      gsap.timeline({ scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 60%', onEnter: () => p.classList.add('play') } });
    });
  });
}
