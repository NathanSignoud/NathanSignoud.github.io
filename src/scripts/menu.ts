import { ScrollTrigger, getLenis } from './motion';

/**
 * Va à une ancre. Une scène épinglée qui porte le même id que l'ancre se rejoint à sa fin ; les autres
 * se rejoignent à leur début (celui de leur pin-spacer : l'élément épinglé, lui, se déplace).
 */
function goTo(id: string, smooth: boolean) {
  const el = document.getElementById(id);
  if (!el) return;
  const st = ScrollTrigger.getById(id);
  const target = st ? st.end : el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(target, smooth ? { duration: 1.4 } : { immediate: true });
  else if (typeof target === 'number') scrollTo({ top: target });
  else target.scrollIntoView();
  // le focus suit, pour la navigation au clavier
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Au chargement d'une URL avec ancre : les scènes épinglées décalent la page, on recale. */
export function jumpToHash() {
  if (location.hash.length > 1) goTo(decodeURIComponent(location.hash.slice(1)), false);
}

export function initMenu() {
  const dialog = document.getElementById('chapters') as HTMLDialogElement | null;
  if (!dialog) return;

  document.querySelector('[data-menu-open]')?.addEventListener('click', () => {
    dialog.showModal();
    getLenis()?.stop();
  });
  dialog.addEventListener('close', () => getLenis()?.start());

  // ancres de la page courante (menu, liens internes) : défilement doux au lieu du saut
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.pathname !== location.pathname || a.hash.length < 2) return;
    e.preventDefault();
    if (dialog.open) dialog.close();
    history.pushState(null, '', a.hash);
    goTo(decodeURIComponent(a.hash.slice(1)), true);
  });
}
