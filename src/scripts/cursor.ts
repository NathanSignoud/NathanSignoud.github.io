import { gsap } from './motion';

/** Curseur en papier jaune (souris uniquement) et éléments [data-magnetic] qui suivent la souris. */
export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  dot.append(label);
  document.body.append(dot);

  const x = gsap.quickTo(dot, 'x', { duration: 0.2, ease: 'power3' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.2, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    x(e.clientX);
    y(e.clientY);
    const hot = (e.target as Element).closest('a, button, [data-cursor]');
    const text = hot?.getAttribute('data-cursor') ?? '';
    if (label.textContent !== text) label.textContent = text;
    dot.classList.add('live');
    dot.classList.toggle('hot', !!hot);
    dot.classList.toggle('labeled', !!text);
  });
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('live'));

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const mx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const my = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3);
      my((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}
