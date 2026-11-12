import { gsap } from './motion';

/** Fermeture à l'iris : le disque se referme pendant qu'on fait défiler la dernière scène. */
export function initCredits() {
  const iris = document.querySelector<HTMLElement>('[data-iris]');
  if (!iris) return;
  const disc = iris.firstElementChild as HTMLElement;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(disc, { '--r': '75%' }, {
      '--r': '2.5%',
      ease: 'power1.in',
      scrollTrigger: { trigger: iris, start: 'top top', end: '+=100%', pin: true, scrub: 0.6 },
    });
  });
}
