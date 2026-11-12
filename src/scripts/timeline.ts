import { gsap, ScrollTrigger, getLenis } from './motion';

/**
 * Sur ordinateur, la timeline s'épingle : chaque cran de scroll amène la tête de lecture
 * sur l'expérience suivante, dont la fiche apparaît. Ailleurs : une simple liste.
 */
export function initTimeline() {
  const root = document.querySelector<HTMLElement>('[data-timeline]');
  if (!root) return;
  const win = root.querySelector<HTMLElement>('[data-window]')!;
  const tracks = root.querySelector<HTMLElement>('[data-tracks]')!;
  const tc = root.querySelector<HTMLElement>('[data-tc]')!;
  const cards = [...root.querySelectorAll<HTMLElement>('[data-stop]')];
  const clips = [...root.querySelectorAll<HTMLElement>('[data-clip]')];
  const span = Number(tracks.dataset.span);
  const months = cards.map((c) => Number(c.dataset.m));
  const n = cards.length;

  gsap.matchMedia().add('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('is-scrub');
    const setX = gsap.quickSetter(tracks, 'x', 'px');
    let active = -1;

    const render = (p: number) => {
      const f = p * (n - 1), i = Math.floor(f), k = Math.min(i + 1, n - 1);
      const m = months[i] + (months[k] - months[i]) * (f - i);
      // la tête de lecture est au centre ; le clip actif s'y cale par son début
      setX(win.clientWidth / 2 - (m / span) * tracks.offsetWidth - 10);
      tc.textContent = `${2021 + Math.floor(m / 12)}:${String(Math.floor(m % 12) + 1).padStart(2, '0')}`;
      const a = Math.round(f);
      if (a === active) return;
      active = a;
      cards.forEach((c, j) => c.classList.toggle('on', j === a));
      clips.forEach((c) => c.classList.toggle('on', Number(c.dataset.clip) === a));
    };

    const st = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: () => '+=' + innerHeight * 0.6 * n,
      pin: true,
      snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power1.inOut' },
      onUpdate: (s) => render(s.progress),
      onRefresh: (s) => render(s.progress),
    });

    // au clavier, une fiche qui reçoit le focus est amenée sous la tête de lecture
    const onFocus = (e: FocusEvent) => {
      const j = cards.findIndex((c) => c.contains(e.target as Node));
      if (j < 0) return;
      const y = st.start + ((st.end - st.start) * j) / (n - 1);
      getLenis()?.scrollTo(y, { immediate: true }) ?? scrollTo({ top: y });
    };
    root.addEventListener('focusin', onFocus);

    return () => {
      root.classList.remove('is-scrub');
      root.removeEventListener('focusin', onFocus);
      gsap.set(tracks, { clearProps: 'x' });
      cards.forEach((c) => c.classList.remove('on'));
      clips.forEach((c) => c.classList.remove('on'));
    };
  });
}
