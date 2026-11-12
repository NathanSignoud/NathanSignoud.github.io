import { gsap } from './motion';

/**
 * Collages en papier : quand un panneau [data-assemble] entre à l'écran, ses pièces [data-piece]
 * arrivent de positions dispersées et se posent. Les affiches de projets montent à des vitesses
 * différentes et s'inclinent sous la souris.
 */
export function initCollage() {
  gsap.matchMedia().add(
    { motion: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)', wide: '(min-width: 861px)' },
    (ctx) => {
      const { motion, fine, wide } = ctx.conditions as Record<string, boolean>;
      if (!motion) return;
      const rand = gsap.utils.random;

      document.querySelectorAll<HTMLElement>('[data-assemble]').forEach((panel) => {
        gsap.from(panel.querySelectorAll('[data-piece]'), {
          x: () => rand(-160, 160),
          y: () => rand(-120, 120),
          rotation: () => rand(-50, 50),
          scale: () => rand(0.7, 1.2),
          ease: 'power2.out',
          stagger: 0.02,
          scrollTrigger: { trigger: panel, start: 'top 95%', end: 'top 35%', scrub: 0.8 },
        });
      });

      if (wide) {
        document.querySelectorAll<HTMLElement>('[data-wall] > li').forEach((li, i) => {
          gsap.from(li, {
            y: 140 + i * 90,
            ease: 'none',
            scrollTrigger: { trigger: li.parentElement, start: 'top bottom', end: 'bottom 70%', scrub: 0.6 },
          });
        });
      }

      if (fine) {
        document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
          const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
          const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
          card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 14);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
          });
          card.addEventListener('pointerleave', () => { rx(0); ry(0); });
        });
      }
    },
  );
}
