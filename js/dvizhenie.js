// Движение по прокрутке, тема и меню. Свой код, без пакетов.
// Скрипт пишет в переменную --p число от 0 до 1: насколько блок поднялся над низом экрана.
// Как блок движется, решает css/style.css. В режиме «меньше движения» остаётся только прозрачность.

const KLYUCH = 'jerky-mari-el-tema';
const koren = document.documentElement;

export function tema() {
  const knopka = document.querySelector('.tema');
  const cvet = document.querySelector('meta[name="theme-color"]');
  const pokazat = () => { if (cvet) cvet.content = koren.dataset.tema === 'temn' ? '#17140F' : '#FFC531'; };
  pokazat();
  if (!knopka) return;
  knopka.addEventListener('click', () => {
    const t = koren.dataset.tema === 'temn' ? 'svet' : 'temn';
    koren.dataset.tema = t;
    try { localStorage.setItem(KLYUCH, t); } catch (e) { /* хранилище закрыто: тема живёт до перезагрузки */ }
    pokazat();
  });
}

export function menyu() {
  const knopka = document.querySelector('.burger'), panel = document.getElementById('polnoe');
  if (!knopka || !panel) return;
  const otkryt = (da) => {
    panel.classList.toggle('otkr', da);
    knopka.setAttribute('aria-expanded', String(da));
    knopka.setAttribute('aria-label', da ? 'Закрыть меню' : 'Открыть меню');
    koren.style.overflow = da ? 'hidden' : '';
  };
  knopka.addEventListener('click', () => otkryt(!panel.classList.contains('otkr')));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) otkryt(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('otkr')) { otkryt(false); knopka.focus(); } });
  matchMedia('(min-width: 1080px)').addEventListener('change', (e) => { if (e.matches) otkryt(false); });
}

export function skrab() {
  const bloki = [...document.querySelectorAll('[data-skrab]')];
  const put = new Map(bloki.map((b) => [b, parseFloat(b.dataset.skrab) || 0.55]));
  const vidno = new Set();
  const hod = document.querySelector('.hod-stranicy');
  const pervyj = document.querySelector('.pervyj');
  const lenta = document.querySelector('.lenta ul');
  let vh = innerHeight, zhdet = false;

  if (lenta) for (const li of [...lenta.children]) lenta.append(li.cloneNode(true));

  const schitat = () => {
    zhdet = false;
    const y = scrollY, vsego = koren.scrollHeight - vh;
    const uKonca = 1 - Math.max(0, vsego - y) / (vh * 0.4);
    for (const b of vidno) {
      const p = Math.max((vh - b.getBoundingClientRect().top) / (vh * put.get(b)), uKonca);
      b.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
    }
    if (hod) hod.style.setProperty('--hod-s', vsego > 0 ? Math.min(1, y / vsego).toFixed(4) : '0');
    if (pervyj && y < vh * 1.5) pervyj.style.setProperty('--sy', y.toFixed(0));
    if (lenta) {
      const r = lenta.parentElement.getBoundingClientRect();
      if (r.bottom > -60 && r.top < vh + 60) lenta.style.setProperty('--sdvig', Math.max(0, (vh - r.top) * 0.6).toFixed(0));
    }
  };
  const zapros = () => { if (!zhdet) { zhdet = true; requestAnimationFrame(schitat); } };

  const nablyudatel = new IntersectionObserver((zapisi) => {
    for (const z of zapisi) {
      if (z.isIntersecting) vidno.add(z.target);
      else {
        vidno.delete(z.target);
        z.target.style.setProperty('--p', z.boundingClientRect.top > 0 ? '0' : '1');
      }
    }
    zapros();
  }, { rootMargin: '5% 0px 5% 0px' });
  for (const b of bloki) nablyudatel.observe(b);

  addEventListener('scroll', zapros, { passive: true });
  addEventListener('resize', () => { vh = innerHeight; zapros(); });
  zapros();
}
