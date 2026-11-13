/** Formulaire de contact : validation, envoi en POST JSON vers Web3Forms, états envoi / succès / erreur. */
export function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const send = form.querySelector<HTMLButtonElement>('.send')!;
  const fields = ['name', 'email', 'message'] as const;

  const check = () => {
    let first: HTMLElement | null = null;
    for (const name of fields) {
      const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
      el.value = el.value.trim();
      const ok = el.checkValidity();
      el.setAttribute('aria-invalid', String(!ok));
      form.querySelector(`#err-${name}`)!.textContent = ok ? '' : form.dataset[`err${name[0].toUpperCase()}${name.slice(1)}` as 'errName']!;
      if (!ok && !first) first = el;
    }
    first?.focus();
    return !first;
  };

  const show = (tpl: string) => {
    status.replaceChildren(form.querySelector<HTMLTemplateElement>(`template[data-${tpl}]`)!.content.cloneNode(true));
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!check()) return;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    // un robot a coché le piège : on fait comme si tout allait bien, sans rien envoyer
    if (data.botcheck) { form.reset(); show('success'); return; }
    if (!form.dataset.key) { show('error'); return; }
    send.disabled = true;
    send.textContent = form.dataset.sending!;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, access_key: form.dataset.key, subject: `Site : message de ${data.name}`, from_name: 'Site Nathan Signoud' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message ?? res.statusText);
      form.reset();
      show('success');
    } catch {
      show('error'); // le texte saisi reste dans le formulaire : rien n'est perdu
    } finally {
      send.disabled = false;
      send.textContent = form.dataset.send!;
    }
  });
}
