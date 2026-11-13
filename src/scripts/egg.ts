import { getLenis } from './motion';

const KEYS = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const GESTURES = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'tap', 'tap'];
const DURATION = 20000;
// l'adversaire est écrit à l'avance : mêmes lampadaires, mêmes délais de détection à chaque partie
const SCRIPT = Array.from({ length: 18 }, (_, k) => ({
  at: 600 + k * 1050,
  x: 8 + ((k * 37) % 80),
  h: 0.72 + ((k * 13) % 5) * 0.07,
  yolo: 1150 + ((k * 290) % 850),
}));
const LAMP = '<svg viewBox="0 0 40 120" aria-hidden="true"><rect x="17" y="22" width="6" height="98" fill="#0d0d0d"/><path d="M20 24Q20 8 33 8v4q-9 0-9 12z" fill="#0d0d0d"/><path d="M27 9h12l-3 8h-6z" fill="#0d0d0d"/><circle cx="33" cy="19" r="3.2" fill="#ffd21f"/></svg>';

/** Scène cachée : code Konami (ou gestes) puis mini-jeu « Détecte les lampadaires ». */
export function initEgg() {
  const dialog = document.getElementById('egg') as HTMLDialogElement | null;
  if (!dialog) return;
  const $ = <T extends HTMLElement>(sel: string) => dialog.querySelector<T>(sel)!;
  const street = $('[data-street]');
  const you = $('[data-you]'), bot = $('[data-bot]'), time = $('[data-time]');
  const intro = $('[data-intro]'), end = $('[data-end]'), final = $('[data-final]');
  const startBtn = $<HTMLButtonElement>('[data-start]'), replay = $<HTMLButtonElement>('[data-replay]');
  const d = dialog.dataset;
  let timers: number[] = [];
  let score = { you: 0, bot: 0 };
  let t0 = 0, raf = 0, running = false;

  const render = () => { you.textContent = String(score.you); bot.textContent = String(score.bot); };
  const stop = () => { running = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const reset = () => {
    stop(); street.replaceChildren(); score = { you: 0, bot: 0 }; render();
    time.textContent = '20'; intro.hidden = false; end.hidden = true; startBtn.hidden = false; replay.hidden = true;
  };
  const tick = () => {
    time.textContent = String(Math.max(0, Math.ceil((DURATION - (performance.now() - t0)) / 1000)));
    if (running) raf = requestAnimationFrame(tick);
  };
  const spawn = (s: (typeof SCRIPT)[number]) => {
    const lamp = document.createElement('button');
    lamp.type = 'button';
    lamp.className = 'g-lamp';
    lamp.setAttribute('aria-label', d.lamp!);
    lamp.style.left = `${s.x}%`;
    lamp.style.setProperty('--h', String(s.h));
    lamp.style.setProperty('--yolo', `${s.yolo}ms`);
    lamp.innerHTML = `${LAMP}<span class="bbox"><i>${d.tag}</i></span>`;
    street.append(lamp);
    const settle = (who: 'you' | 'bot') => {
      if (lamp.dataset.done) return;
      lamp.dataset.done = who;
      score[who]++;
      render();
      setTimeout(() => lamp.remove(), who === 'you' ? 450 : 700);
    };
    lamp.addEventListener('click', () => settle('you'));
    timers.push(window.setTimeout(() => settle('bot'), s.yolo));
  };
  const finish = () => {
    stop();
    street.replaceChildren();
    const verdict = score.you > score.bot ? d.win : score.you < score.bot ? d.lose : d.draw;
    final.textContent = `${d.final!.replace('{you}', String(score.you)).replace('{bot}', String(score.bot))} ${verdict}`;
    end.hidden = false;
    replay.hidden = false;
    replay.focus();
  };
  const start = () => {
    reset();
    intro.hidden = true; startBtn.hidden = true; replay.hidden = true; running = true; t0 = performance.now();
    SCRIPT.forEach((s) => timers.push(window.setTimeout(() => spawn(s), s.at)));
    timers.push(window.setTimeout(finish, DURATION + 2200));
    tick();
  };
  startBtn.addEventListener('click', start);
  replay.addEventListener('click', start);
  // « Écrivez-moi » : on referme la scène avant de rejoindre le formulaire
  $('[data-write]').addEventListener('click', () => dialog.close());

  const open = () => {
    if (dialog.open) return;
    reset();
    dialog.showModal();
    getLenis()?.stop();
  };
  dialog.addEventListener('close', () => { stop(); getLenis()?.start(); });

  // clavier : ↑ ↑ ↓ ↓ ← → ← → B A
  let k = 0;
  addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    k = key === KEYS[k] ? k + 1 : key === KEYS[0] ? 1 : 0;
    if (k === KEYS.length) { k = 0; open(); }
  });

  // téléphone : les mêmes flèches en glissements, puis deux taps
  let g = 0, sx = 0, sy = 0, st = 0;
  addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st = performance.now(); }, { passive: true });
  addEventListener('touchend', (e) => {
    if (dialog.open) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy, dist = Math.hypot(dx, dy);
    const gesture = dist < 12 && performance.now() - st < 300 ? 'tap'
      : dist > 40 ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')) : null;
    if (!gesture) return;
    g = gesture === GESTURES[g] ? g + 1 : gesture === GESTURES[0] ? 1 : 0;
    if (g === GESTURES.length) { g = 0; open(); }
  }, { passive: true });
}
