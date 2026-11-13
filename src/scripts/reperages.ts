import { gsap } from './motion';

/** Repérages : le trajet se dessine étape par étape au scroll, chaque lieu s'allume à l'arrivée. */
export function initReperages() {
  const root = document.querySelector<HTMLElement>('[data-reperages]');
  if (!root) return;
  const legs = root.querySelectorAll<SVGPathElement>('.leg');
  const places = root.querySelectorAll<HTMLElement>('[data-place]');

  gsap.matchMedia().add({ wide: '(min-width: 861px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    const { wide, motion } = ctx.conditions as Record<string, boolean>;
    if (!motion) return;
    gsap.set(legs, { strokeDasharray: 1, strokeDashoffset: 1 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: wide
        ? { trigger: root, start: 'top top', end: '+=120%', pin: true, scrub: 0.6 }
        : { trigger: root.querySelector('.map'), start: 'top 75%', end: 'bottom 40%', scrub: 0.6 },
    });
    tl.from(places[0], { autoAlpha: 0, scale: 0.6, duration: 0.3 });
    legs.forEach((leg, i) => {
      tl.to(leg, { strokeDashoffset: 0, duration: 1 }).from(places[i + 1], { autoAlpha: 0, scale: 0.6, duration: 0.3 });
    });
    tl.to({}, { duration: 0.4 });
  });
}
