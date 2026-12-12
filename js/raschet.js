// Расчёты финансового плана. Те же формулы, что в отчёте, раздел 11.
import { D } from './dannye.js?v=a2e5e48f';

const okr = Math.round;
const o = D.obshchee;

// Выручка и прямые расходы на 1 кг проданного джерки
export function naKg(s) {
  const syr = 1 / s.vyhod;                       // кг сырого мяса на 1 кг джерки
  const myaso = okr(syr * s.myaso);
  const marinad = okr(syr * o.marinad);
  const obshch = myaso + marinad + o.elektr + o.moika;
  const seb50 = obshch + okr(20 * o.upak50);     // 1 кг в пачках по 50 г
  const seb100 = obshch + okr(10 * o.upak100);   // 1 кг в пачках по 100 г
  const vyr50 = 20 * (o.opt * s.opt50 + (1 - o.opt) * s.roz50);
  const vyr100 = 10 * (o.opt * s.opt100 + (1 - o.opt) * s.roz100);
  const pachek = o.d50 * 20 + (1 - o.d50) * 10;  // пачек в 1 кг
  const vyruchka = okr(o.d50 * vyr50 + (1 - o.d50) * vyr100);
  const rashod = okr(o.d50 * seb50 + (1 - o.d50) * seb100 + pachek * o.kod);
  return { vyruchka, rashod, ostatok: vyruchka - rashod, seb50, seb100, pachek, myaso };
}

// Итог месяца. variant: 'A' владелец сам, 'B' один наёмный работник
export function mesyac(kg, s, variant) {
  const k = naKg(s);
  const vyruchka = kg * k.vyruchka;
  const pryamye = kg * k.rashod;
  const post = D.post[variant];
  const pribyl = vyruchka - pryamye - post;
  const nalog = okr(Math.max(pribyl * o.nalog, vyruchka * o.nalogMin));
  return { vyruchka, pryamye, post, pribyl, nalog, ostatok: pribyl - nalog, pachek: okr(kg * k.pachek) };
}

// Точка нуля, кг в месяц. dohod: сколько владелец хочет получать на руки
export function nol(s, variant, dohod = 0) {
  const k = naKg(s);
  if (!dohod) return D.post[variant] / (k.ostatok - k.vyruchka * o.nalogMin);
  return (dohod / (1 - o.nalog) + D.post[variant]) / k.ostatok;
}

// Деньги цеха по месяцам продаж в базовом плане. beret: сколько владелец берёт в месяц
export function dengi(variant, beret = 0, mesyacev = 40) {
  const s = D.scenarii.baz;
  let summa = -D.vlozh[variant];
  const ryad = [summa];
  let srok = null;
  for (let m = 1; m <= mesyacev; m++) {
    const kg = m <= D.razgon.length ? D.razgon[m - 1] : s.kg;
    summa += mesyac(kg, s, variant).ostatok - beret;
    ryad.push(summa);
    if (srok === null && summa >= 0) srok = m;
  }
  return { ryad, srok };
}

// Число с пробелами между тысячами: 1 148 424
export function chislo(n, znakov = 0) {
  const s = Math.abs(n).toFixed(znakov).replace('.', ',');
  const [c, d] = s.split(',');
  const t = c.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (n < 0 ? 'минус ' : '') + t + (d ? ',' + d : '');
}
