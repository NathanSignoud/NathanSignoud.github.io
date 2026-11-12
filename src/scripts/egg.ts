import { getLenis } from './motion';

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Code Konami : le site passe en film muet et affiche un carton. */
export function initEgg() {
  const dialog = document.getElementById('egg') as HTMLDialogElement | null;
  if (!dialog) return;
  let i = 0;
  addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    i = key === CODE[i] ? i + 1 : key === CODE[0] ? 1 : 0;
    if (i < CODE.length) return;
    i = 0;
    document.documentElement.classList.add('silent');
    dialog.showModal();
    getLenis()?.stop();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('silent');
    getLenis()?.start();
  });
}
