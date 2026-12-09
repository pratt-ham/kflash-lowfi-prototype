/* Kflash - boot */

syncChrome();
applyTypeScale();
loadVoices();

function dropShell() {
  const el = document.getElementById('bootshell');
  if (el) el.remove();
}
function startRoute() {
  dropShell();
  const hash = location.hash.replace(/^#/, '');
  if (hash) {
    const [rawName, qs] = hash.split('?');
    const name = decodeURIComponent(rawName || '');
    /* URLSearchParams so a value may contain an encoded & (Food & Drink) */
    const params = Object.fromEntries(new URLSearchParams(qs || ''));
    if (ROUTES[name]) { go(name, params, { push: false }); return; }
  }
  go('splash', {}, { push: false });
}

window.addEventListener('DOMContentLoaded', startRoute);
window.addEventListener('hashchange', startRoute);

setInterval(() => {
  const el = document.querySelector('.sb-time');
  if (!el) return;
  const d = new Date();
  el.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}, 20000);

window.KFLASH = { state: () => S, session: () => SESSION, go, words: W, cats: CATS, routes: ROUTES };

/* installable: the app works from the home screen, and audio and emoji are instant */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
