/** Clé du lien personnalisé (?pour=<clé>), mémorisée le temps de la visite. Null si absente. */
export function pourSlug(): string | null {
  let raw = new URLSearchParams(location.search).get('pour');
  try { raw ??= sessionStorage.getItem('pour'); } catch { /* stockage indisponible : tant pis */ }
  return raw?.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60) || null;
}

/**
 * Liens personnalisés : avec ?pour=<clé>, l'intro affiche « Bonjour <Entreprise> » et les affiches
 * choisies passent en premier. Une clé inconnue est ignorée. Tout se passe dans le navigateur.
 */
export async function initPour() {
  const hello = document.querySelector<HTMLElement>('[data-hello]');
  const slug = pourSlug();
  if (!hello || !slug) return;
  let data: { nom: string; projets: string[] };
  try {
    const res = await fetch(`/pour/${slug}.json`);
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return;
  }
  try { sessionStorage.setItem('pour', slug); } catch { /* idem */ }

  hello.textContent = hello.dataset.hello!.replace('{nom}', data.nom);
  hello.hidden = false;
  hello.closest('[data-stage]')?.classList.add('greeted');

  const wall = document.querySelector<HTMLElement>('[data-wall]');
  for (const id of data.projets) {
    const li = wall?.querySelector<HTMLElement>(`[data-project="${CSS.escape(id)}"]`);
    if (!li) continue;
    li.classList.add('featured');
    const pick = document.createElement('span');
    pick.className = 'pick';
    pick.textContent = wall!.dataset.pick!.replace('{nom}', data.nom);
    li.append(pick);
  }
}
