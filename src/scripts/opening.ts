import { gsap, ScrollTrigger, SplitText } from './motion';

/** Centre et largeur d'un élément dans la scène, hors transformations. */
const box = (el: HTMLElement) => ({
  cx: el.offsetLeft + el.offsetWidth / 2,
  cy: el.offsetTop + el.offsetHeight / 2,
  w: el.offsetWidth,
});

export function initOpening() {
  const root = document.querySelector<HTMLElement>('[data-opening]');
  if (!root) return;
  const q = gsap.utils.selector(root);
  const stage = q('[data-stage]')[0] as HTMLElement;
  const lens = q('[data-lens]')[0] as HTMLElement;
  const rings = lens.querySelector('.rings');
  const [stripA, stripB] = q('[data-strip]') as HTMLElement[];
  const papers = [stripA, stripB].map((s) => s.firstElementChild);
  // les lettres du nom arrivent dans l'ordre alphabétique (rang calculé au build) ;
  // l'entrée anime .li, la sortie au scroll anime son parent .l : les deux ne se marchent pas dessus
  const letters = (q('.li') as HTMLElement[]).sort((a, b) => Number(a.dataset.r) - Number(b.dataset.r));

  gsap.matchMedia().add(
    {
      wide: '(min-width: 768px)',
      motion: '(prefers-reduced-motion: no-preference)',
      fine: '(hover: hover) and (pointer: fine)',
    },
    (ctx) => {
      const { wide, motion, fine } = ctx.conditions as Record<string, boolean>;
      if (!motion) return;
      // Mesures prises une seule fois par rafraîchissement : lire une taille entre deux écritures de style
      // force le navigateur à recalculer toute la mise en page (ici, une fois par lettre).
      let w = 0, h = 0, lensBox = box(lens), aBox = box(stripA), bBox = box(stripB);
      const measure = () => {
        w = stage.clientWidth; h = stage.clientHeight;
        lensBox = box(lens); aBox = box(stripA); bBox = box(stripB);
      };
      measure();
      ScrollTrigger.addEventListener('refreshInit', measure);

      // 1. Au chargement : les papiers glissent, le disque se pose, les lettres tombent.
      gsap.timeline({ delay: 0.15 })
        .from(papers, { xPercent: (i) => (i ? 60 : -60), duration: 1.3, ease: 'power4.out' }, 0)
        .from(lens.firstElementChild, { scale: 0, rotation: -120, duration: 1.1, ease: 'back.out(1.5)' }, 0.25)
        .from(letters, {
          autoAlpha: 0,
          scale: 1.7,
          yPercent: -30,
          rotation: () => gsap.utils.random(-18, 18),
          duration: 0.55,
          ease: 'power3.out',
          stagger: 0.075,
        }, 0.4)
        .from([stripA, stripB, lens], { '--sh-on': 0, duration: 0.5 }, 1.1) // les ombres se posent une fois les papiers en place
        // comme pour les lettres : l'entrée anime le contenu de [data-fade], la sortie au scroll son parent
        .from(q('[data-fade] > *'), { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.08 }, '-=0.25');

      // 2. Au scroll : le nom s'envole comme du papier soufflé, l'objectif s'avance,
      //    les bandes encadrent la présentation.
      const rand = gsap.utils.random;
      const axis = wide ? 'xPercent' : 'yPercent'; // téléphone : l'écran se coupe en haut / bas
      const target = () =>
        wide
          ? { cx: w * 0.7, cy: h * 0.5, d: Math.min(w * 0.42, h * 0.7) }
          : { cx: w * 0.5, cy: h * 0.27, d: Math.min(w * 0.66, h * 0.34) };
      const split = SplitText.create(q('[data-say]')[0], { type: 'words', mask: 'words', wordsClass: 'word' });

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'a-propos', // le menu « À propos » rejoint la fin de cette scène
          trigger: root,
          start: 'top top',
          end: () => '+=' + h * 1.6,
          pin: true,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(q('[data-fade]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, immediateRender: false }, 0)
        .to(q('.l'), {
          x: () => rand(-0.6, 0.6) * w,
          y: () => -rand(0.75, 1.2) * h,
          rotation: () => rand(-110, 110),
          scale: () => rand(0.6, 1.3),
          duration: 0.4,
          ease: 'power2.in',
          stagger: { amount: 0.15, from: 'random' },
        }, 0)
        .to(lens, {
          x: () => target().cx - lensBox.cx,
          y: () => target().cy - lensBox.cy,
          scale: () => target().d / lensBox.w,
          rotation: 25,
          duration: 0.6,
          ease: 'power2.inOut',
        }, 0.15)
        .fromTo(rings, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'power2.out' }, 0.35)
        .to(stripA, { y: () => h * (wide ? 0.12 : 0.06) - aBox.cy, rotation: wide ? -2 : -3, duration: 0.6, ease: 'power2.inOut' }, 0.1)
        .to(stripB, { y: () => h * (wide ? 0.88 : 0.95) - bBox.cy, rotation: wide ? 1.5 : 2, duration: 0.6, ease: 'power2.inOut' }, 0.12)
        // Deux caméras : l'écran se coupe en deux, puis les deux moitiés se croisent et laissent un seul plan
        .set(q('.cam'), { visibility: 'visible' }, 0.7)
        .fromTo(q('.cam-a'), { [axis]: -100 }, { [axis]: 0, duration: 0.2, ease: 'power3.out' }, 0.7)
        .fromTo(q('.cam-b'), { [axis]: 100 }, { [axis]: 0, duration: 0.2, ease: 'power3.out' }, 0.72)
        .from(q('.cam-say'), { autoAlpha: 0, y: 20, duration: 0.12, stagger: 0.06 }, 0.82)
        .set(q('[data-intro]'), { visibility: 'visible' }, 1)
        .to(q('.cam > *'), { autoAlpha: 0, duration: 0.06 }, 0.98)
        .to(q('.cam-a'), { [axis]: 200, duration: 0.3, ease: 'power2.in' }, 1)
        .to(q('.cam-b'), { [axis]: -200, duration: 0.3, ease: 'power2.in' }, 1)
        .from(q('.seq'), { autoAlpha: 0, y: 16, duration: 0.15 }, 1.15)
        .from(split.words, { yPercent: 110, duration: 0.3, stagger: 0.02, ease: 'power2.out' }, 1.2)
        .from(q('.more'), { autoAlpha: 0, y: 20, duration: 0.2 }, 1.42)
        .to({}, { duration: 0.25 });

      // 3. À la souris : chaque couche de papier bouge selon sa profondeur.
      let onMove: ((e: PointerEvent) => void) | undefined;
      if (fine) {
        const movers = (q('[data-depth]') as HTMLElement[]).map((el) => ({
          d: Number(el.dataset.depth),
          x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
          y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
        }));
        onMove = (e) => {
          const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          for (const m of movers) { m.x(nx * 40 * m.d); m.y(ny * 26 * m.d); }
        };
        addEventListener('pointermove', onMove);
      }

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure);
        split.revert();
        if (onMove) removeEventListener('pointermove', onMove);
      };
    },
  );
}
