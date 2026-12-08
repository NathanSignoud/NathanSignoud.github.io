import { gsap, ScrollTrigger, getLenis } from './motion';

/**
 * Sur ordinateur, la timeline s'épingle : le scroll déplace la tête de lecture d'une expérience
 * à l'autre, dont la fiche apparaît. Un clic sur un clip ou sur les flèches y mène directement.
 * Ailleurs : une simple liste.
 * Pas d'aimantation (snap) : elle entre en conflit avec le défilement doux et fait reculer la page.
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
  const count = root.querySelector<HTMLElement>('[data-tl-count]')!;
  const arrows = [...root.querySelectorAll<HTMLButtonElement>('[data-tl-go]')];

  // compteurs ([450] dans le YAML) : de zéro jusqu'au chiffre réel, une fois par fiche
  const fmt = new Intl.NumberFormat(document.documentElement.lang);
  const counted = new WeakSet<HTMLElement>();
  const countUp = (card: HTMLElement) => {
    if (counted.has(card)) return;
    counted.add(card);
    card.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const o = { v: 0 };
      gsap.to(o, { v: Number(el.dataset.count), duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)); } });
    });
  };

  gsap.matchMedia().add('(max-width: 899px), (max-height: 599px)', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && countUp(e.target as HTMLElement)), { threshold: 0.5 });
    cards.forEach((c) => c.querySelector('[data-count]') && io.observe(c));
    return () => io.disconnect();
  });

  gsap.matchMedia().add('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('is-scrub');
    const setX = gsap.quickSetter(tracks, 'x', 'px');
    let active = -1;

    const render = (p: number) => {
      const f = p * (n - 1), i = Math.floor(f), k = Math.min(i + 1, n - 1);
      // la tête de lecture ralentit sur chaque fiche et file entre deux : on s'y pose sans aimantation
      const d = f - i, eased = d < 0.5 ? 4 * d ** 3 : 1 - (2 - 2 * d) ** 3 / 2;
      const m = months[i] + (months[k] - months[i]) * eased;
      // la tête de lecture est au centre ; le clip actif s'y cale par son début
      setX(win.clientWidth / 2 - (m / span) * tracks.offsetWidth - 10);
      tc.textContent = `${2021 + Math.floor((m + 0.05) / 12)}:${String(Math.floor((m + 0.05) % 12) + 1).padStart(2, '0')}`;
      const a = Math.round(f);
      root.style.setProperty('--drift', (f - a).toFixed(3)); // parallaxe des photogrammes
      if (a === active) return;
      active = a;
      cards.forEach((c, j) => c.classList.toggle('on', j === a));
      countUp(cards[a]);
      clips.forEach((c) => c.classList.toggle('on', Number(c.dataset.clip) === a));
      count.textContent = `${a + 1} / ${n}`;
      arrows.forEach((b) => b.toggleAttribute('disabled', a + Number(b.dataset.tlGo) < 0 || a + Number(b.dataset.tlGo) >= n));
    };

    const st = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: () => '+=' + innerHeight * 0.3 * n,
      pin: true,
      onUpdate: (s) => render(s.progress),
      onRefresh: (s) => render(s.progress),
    });

    const goTo = (j: number, immediate: boolean) => {
      const y = st.start + ((st.end - st.start) * j) / (n - 1);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, immediate ? { immediate: true } : { duration: 0.8 });
      else scrollTo({ top: y });
    };
    // au clavier, une fiche qui reçoit le focus est amenée sous la tête de lecture
    const onFocus = (e: FocusEvent) => {
      const j = cards.findIndex((c) => c.contains(e.target as Node));
      if (j >= 0 && j !== active) goTo(j, true);
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element;
      const clip = el.closest<HTMLElement>('[data-clip]');
      const arrow = el.closest<HTMLElement>('[data-tl-go]');
      if (clip) goTo(Number(clip.dataset.clip), false);
      else if (arrow) goTo(gsap.utils.clamp(0, n - 1, active + Number(arrow.dataset.tlGo)), false);
    };
    root.addEventListener('focusin', onFocus);
    root.addEventListener('click', onClick);

    return () => {
      root.classList.remove('is-scrub');
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('click', onClick);
      gsap.set(tracks, { clearProps: 'x' });
      cards.forEach((c) => c.classList.remove('on'));
      clips.forEach((c) => c.classList.remove('on'));
    };
  });
}
