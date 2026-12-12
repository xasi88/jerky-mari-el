// Графики и калькулятор. Цвета и размеры берут из переменных css/style.css.
import { D } from './dannye.js?v=543b6d1e';
import { naKg, mesyac, nol, dengi, chislo } from './raschet.js?v=543b6d1e';

const el = (teg, klass, tekst) => {
  const e = document.createElement(teg);
  if (klass) e.className = klass;
  if (tekst != null) e.textContent = tekst;
  return e;
};
const id = (x) => document.getElementById(x);
const rub = (n) => chislo(n) + ' руб.';

// Полосы. ryady: [{ n, v } или { n, ot, do }], t: готовая подпись, akc: главное, tip: подсказка
export function polosy(korob, ryady, { max, ed = '', fmt = chislo, cel = null } = {}) {
  const spisok = el('div', 'g-polosy');
  spisok.setAttribute('role', 'list');
  ryady.forEach((r, i) => {
    const diap = r.ot != null;
    const ryad = el('div', 'g-ryad' + (r.akc ? ' akc' : '') + (diap ? ' diap' : ''));
    ryad.setAttribute('role', 'listitem');
    ryad.style.setProperty('--ot', (diap ? r.ot / max : 0).toFixed(4));
    ryad.style.setProperty('--do', ((diap ? r.do : r.v) / max).toFixed(4));
    ryad.style.setProperty('--i', i);
    const znach = r.t || (diap ? `${fmt(r.ot)}-${fmt(r.do)}${ed}` : `${fmt(r.v)}${ed}`);
    const dor = el('span', 'g-dorozhka');
    if (cel) {
      const zona = el('i', 'g-cel');
      zona.style.setProperty('--c0', (cel[0] / max).toFixed(4));
      zona.style.setProperty('--c1', (cel[1] / max).toFixed(4));
      dor.append(zona);
    }
    dor.append(el('i', 'g-stolb'));
    ryad.append(el('span', 'g-imya', r.n), el('span', 'g-znach num', znach), dor);
    if (r.tip) ryad.dataset.tip = `${r.n}: ${znach}. ${r.tip}`;
    spisok.append(ryad);
  });
  korob.replaceChildren(spisok);
  return spisok;
}

// Пачка 50 г: себестоимость по частям, цена магазину, своя продажа, полка магазина
export function pachka(korob) {
  const s = D.scenarii.baz;
  const max = 440;
  const spisok = el('div', 'g-polosy');
  const cveta = ['s1', 's2', 's3', 's4'];

  const seb = el('div', 'g-ryad');
  const dor = el('span', 'g-dorozhka');
  let ot = 0;
  D.pachka.forEach((c, i) => {
    const seg = el('i', 'g-stolb seg ' + cveta[i]);
    seg.style.setProperty('--ot', (ot / max).toFixed(4));
    seg.style.setProperty('--do', ((ot + c.v) / max).toFixed(4));
    seg.style.setProperty('--i', i);
    dor.append(seg);
    ot += c.v;
  });
  seb.append(el('span', 'g-imya', 'Себестоимость'), el('span', 'g-znach num', chislo(D.pachkaItogo, 1) + ' руб.'), dor);
  spisok.append(seb);

  const stroki = [
    { n: 'Цена для магазина', v: s.opt50, i: 4 },
    { n: 'Цена при продаже самим: ярмарка, соцсети', v: s.roz50, i: 5 },
    { n: 'Полка магазина с его наценкой', ot: s.opt50 * 1.5, do: s.opt50 * 2, i: 6, shtrih: true },
  ];
  for (const r of stroki) {
    const ryad = el('div', 'g-ryad' + (r.ot ? ' diap' : ''));
    ryad.style.setProperty('--ot', ((r.ot || 0) / max).toFixed(4));
    ryad.style.setProperty('--do', ((r.do || r.v) / max).toFixed(4));
    ryad.style.setProperty('--i', r.i);
    const d = el('span', 'g-dorozhka');
    d.append(el('i', 'g-stolb' + (r.shtrih ? ' shtrih' : '')));
    const znach = r.ot ? `${chislo(r.ot)}-${chislo(r.do)} руб.` : `${chislo(r.v)} руб.`;
    ryad.append(el('span', 'g-imya', r.n), el('span', 'g-znach num', znach), d);
    spisok.append(ryad);
  }

  const leg = el('ul', 'legenda');
  D.pachka.forEach((c, i) => {
    const li = el('li');
    li.append(el('i', cveta[i]), `${c.n}: ${chislo(c.v, 1)} руб.`);
    leg.append(li);
  });
  korob.replaceChildren(spisok, leg);
}

// Сто точек: где живут жители республики
export function zhiteli(korob) {
  const z = D.zhiteli;
  const gor = Math.round(z.gorod / z.respublika * 100);
  const kuzh = Math.max(1, Math.round(z.rayon / z.respublika * 100));
  const setka = el('div', 'g-tochki');
  setka.setAttribute('role', 'img');
  setka.setAttribute('aria-label', `Из 100 жителей республики ${gor} живут в Йошкар-Оле, меньше ${kuzh} в Куженерском районе.`);
  for (let i = 0; i < 100; i++) {
    const t = el('i', i < gor ? 'gor' : i < gor + kuzh ? 'kuzh' : '');
    t.style.setProperty('--i', i);
    setka.append(t);
  }
  const leg = el('ul', 'legenda');
  const punkty = [
    ['s1 krug', `Йошкар-Ола: ${gor} из 100`],
    ['s2 krug', `Куженерский район: меньше ${kuzh} из 100`],
    ['sn krug', 'Остальная республика'],
  ];
  for (const [k, t] of punkty) { const li = el('li'); li.append(el('i', k), t); leg.append(li); }
  korob.replaceChildren(setka, leg);
}

// Три комплекта оборудования: кнопки и состав
export function komplekty(knopki, korob) {
  const pokazat = (k, svezhij) => {
    id('k-summa').textContent = chislo(k.itogo) + ' руб.';
    id('k-vypusk').textContent = 'Выпуск: ' + k.vypusk + '.';
    id('k-dlya').textContent = k.dlya;
    const ryady = k.sostav.map(([n, v]) => ({ n, v }));
    const spisok = polosy(korob, ryady, { max: ryady[0].v, ed: ' руб.' });
    if (svezhij) spisok.classList.add('svezhij');
    for (const b of knopki.children) b.setAttribute('aria-pressed', String(b.dataset.k === k.id));
  };
  for (const k of D.komplekty) {
    const b = el('button', '', k.n);
    b.type = 'button';
    b.dataset.k = k.id;
    b.addEventListener('click', () => pokazat(k, true));
    knopki.append(b);
  }
  pokazat(D.komplekty[0], false);
}

// Линия: деньги цеха нарастающим итогом
export function okupaemost(korob, tablica) {
  const beret = D.obshchee.dohod;
  const A = dengi('A', 0, 38), B = dengi('A', beret, 38);
  const N = A.ryad.length - 1;
  const MIN = -1200000, MAX = 2400000;
  const tip = id('podskazka');

  const risuj = () => {
    const W = Math.max(240, Math.round(korob.clientWidth));
    const H = W < 480 ? 250 : 320;
    const l = 46, r = 14, t = 14, b = 26;
    const x = (m) => l + (W - l - r) * m / N;
    const y = (v) => t + (H - t - b) * (MAX - v) / (MAX - MIN);
    const put = (ryad) => ryad.map((v, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Вложения возвращаются на ${A.srok}-й месяц продаж, если владелец не берёт денег, и на ${B.srok}-й месяц, если он берёт ${chislo(beret)} рублей в месяц.">`;
    for (const v of [-1e6, 1e6, 2e6]) {
      s += `<line class="gl-setka" x1="${l}" x2="${W - r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`;
      s += `<text class="gl-os" x="${l - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v / 1e6} млн</text>`;
    }
    s += `<line class="gl-nol" x1="${l}" x2="${W - r}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`;
    s += `<text class="gl-os" x="${l - 6}" y="${(y(0) + 4).toFixed(1)}" text-anchor="end">0</text>`;
    s += `<text class="gl-os" x="${x(0)}" y="${H - 6}" text-anchor="middle">мес.</text>`;
    for (let m = 6; m <= N; m += 6) s += `<text class="gl-os" x="${x(m).toFixed(1)}" y="${H - 6}" text-anchor="middle">${m}</text>`;
    s += `<path class="gl-l l2" pathLength="1" d="${put(B.ryad)}"/><path class="gl-l l1" pathLength="1" d="${put(A.ryad)}"/>`;
    for (const [srok, k] of [[A.srok, 'l1'], [B.srok, 'l2']]) {
      s += `<circle class="gl-t ${k}" cx="${x(srok).toFixed(1)}" cy="${y(0).toFixed(1)}" r="6"/>`;
      s += `<text class="gl-podp" x="${(x(srok) - 8).toFixed(1)}" y="${(y(0) - 10).toFixed(1)}" text-anchor="end">${srok}-й месяц</text>`;
    }
    s += `<g class="gl-nav" visibility="hidden"><line class="gl-kursor" y1="${t}" y2="${H - b}"/><circle class="gl-t l1" r="5"/><circle class="gl-t l2" r="5"/></g>`;
    s += `<rect class="gl-pole" x="${l}" y="${t}" width="${W - l - r}" height="${H - t - b}" fill="transparent"/></svg>`;
    korob.innerHTML = s;

    const svg = korob.firstElementChild, nav = svg.querySelector('.gl-nav');
    const [linia, t1, t2] = nav.children;
    const pokazat = (e) => {
      const kor = svg.getBoundingClientRect();
      const px = (e.clientX - kor.left) * (W / kor.width);
      const m = Math.min(N, Math.max(0, Math.round((px - l) / ((W - l - r) / N))));
      linia.setAttribute('x1', x(m)); linia.setAttribute('x2', x(m));
      t1.setAttribute('cx', x(m)); t1.setAttribute('cy', y(A.ryad[m]));
      t2.setAttribute('cx', x(m)); t2.setAttribute('cy', y(B.ryad[m]));
      nav.setAttribute('visibility', 'visible');
      tip.textContent = `Месяц ${m}. Не берёт денег: ${rub(A.ryad[m])} Берёт ${chislo(beret)}: ${rub(B.ryad[m])}`;
      tip.hidden = false;
      const shir = tip.offsetWidth;
      const tx = Math.min(innerWidth - shir - 8, Math.max(8, e.clientX - shir / 2));
      tip.style.setProperty('--x', tx + 'px');
      tip.style.setProperty('--y', Math.max(8, kor.top - tip.offsetHeight - 6) + 'px');
    };
    const skryt = () => { nav.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    svg.addEventListener('pointermove', pokazat);
    svg.addEventListener('pointerdown', pokazat);
    svg.addEventListener('pointerleave', skryt);
    svg.addEventListener('pointercancel', skryt);
  };

  // Первый раз рисуем сразу: в фоновой вкладке браузер откладывает кадры
  let shirina = Math.round(korob.clientWidth);
  if (shirina) risuj();
  new ResizeObserver(() => {
    const w = Math.round(korob.clientWidth);
    if (w && w !== shirina) { shirina = w; requestAnimationFrame(risuj); }
  }).observe(korob);

  let t = '<table><thead><tr><th>Месяц</th><th>Не берёт денег</th><th>Берёт 55 000</th></tr></thead><tbody>';
  const soZnakom = (v) => (v < 0 ? '-' : '') + chislo(Math.abs(v));
  for (const m of [0, 3, 6, 12, 15, 24, 36]) t += `<tr><td>${m}</td><td>${soZnakom(A.ryad[m])}</td><td>${soZnakom(B.ryad[m])}</td></tr>`;
  tablica.innerHTML = t + '</tbody></table>';
}

// Калькулятор месяца: ползунок, кто работает, цены и мясо
export function kalkulyator() {
  const polz = id('kg'), itog = id('kalk-itog');
  let variant = 'A', usl = 'baz';
  const shkala = 185 * naKg(D.scenarii.siln).vyruchka;
  const w = (elem, dolya) => elem.style.setProperty('--w', Math.min(1, dolya).toFixed(4));

  const obnovit = (tolchok) => {
    const s = D.scenarii[usl], kg = +polz.value;
    const m = mesyac(kg, s, variant);
    polz.style.setProperty('--zap', ((kg - polz.min) / (polz.max - polz.min) * 100).toFixed(1) + '%');
    id('kg-znach').textContent = kg + ' кг';
    id('kalk-pachek').textContent = `Это около ${chislo(m.pachek)} пачек в месяц.`;
    id('kalk-usl').textContent = `Мясо ${s.myaso} руб./кг, выход ${Math.round(s.vyhod * 100)}%, пачка 50 г магазину за ${s.opt50} руб.`;

    const minus = m.ostatok < 0;
    id('kalk-itog-imya').textContent = minus ? 'Убыток цеха в месяц' : 'Остаётся владельцу в месяц';
    id('kalk-itog-summa').textContent = chislo(Math.abs(m.ostatok)) + ' руб.';
    if (itog.classList.contains('minus') !== minus || tolchok) {
      itog.classList.toggle('minus', minus);
      itog.classList.remove('tolchok');
      void itog.offsetWidth;
      itog.classList.add('tolchok');
    }

    id('kp-vyr').textContent = rub(m.vyruchka);
    id('kp-ras').textContent = rub(m.pryamye + m.post + m.nalog);
    w(id('ks-vyr'), m.vyruchka / shkala);
    w(id('ks-pr'), m.pryamye / shkala);
    w(id('ks-post'), (m.pryamye + m.post) / shkala);
    w(id('ks-nal'), (m.pryamye + m.post + m.nalog) / shkala);
    id('kl-pr').textContent = rub(m.pryamye);
    id('kl-post').textContent = rub(m.post);
    id('kl-nal').textContent = rub(m.nalog);

    const n0 = nol(s, variant), n1 = nol(s, variant, D.obshchee.dohod);
    id('kalk-nol').textContent = `При этих условиях цех выходит в ноль с ${chislo(n0, 1)} кг в месяц. Владелец получает ${chislo(D.obshchee.dohod)} руб. с ${chislo(n1, 1)} кг.`;
  };

  polz.addEventListener('input', () => obnovit(false));
  for (const b of document.querySelectorAll('.kalk [data-var]')) {
    b.addEventListener('click', () => {
      variant = b.dataset.var;
      for (const x of document.querySelectorAll('.kalk [data-var]')) x.setAttribute('aria-pressed', String(x === b));
      obnovit(true);
    });
  }
  for (const b of document.querySelectorAll('.kalk [data-usl]')) {
    b.addEventListener('click', () => {
      usl = b.dataset.usl;
      polz.value = D.scenarii[usl].kg;
      for (const x of document.querySelectorAll('.kalk [data-usl]')) x.setAttribute('aria-pressed', String(x === b));
      obnovit(true);
    });
  }
  obnovit(false);
}

// Подсказка у строк графиков, где есть пояснение
export function podskazki() {
  const tip = id('podskazka');
  let taimer = 0;
  const pokazat = (cel, cx, cy) => {
    tip.textContent = cel.dataset.tip;
    tip.hidden = false;
    const shir = tip.offsetWidth, vys = tip.offsetHeight;
    tip.style.setProperty('--x', Math.min(innerWidth - shir - 8, Math.max(8, cx - shir / 2)) + 'px');
    tip.style.setProperty('--y', Math.max(8, cy - vys - 14) + 'px');
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const cel = e.target.closest ? e.target.closest('[data-tip]') : null;
    if (cel) pokazat(cel, e.clientX, e.clientY); else if (!e.target.closest('.g-liniya')) tip.hidden = true;
  });
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const cel = e.target.closest ? e.target.closest('[data-tip]') : null;
    clearTimeout(taimer);
    if (!cel) { if (!e.target.closest('.g-liniya')) tip.hidden = true; return; }
    pokazat(cel, e.clientX, e.clientY);
    taimer = setTimeout(() => { tip.hidden = true; }, 2600);
  });
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
}
