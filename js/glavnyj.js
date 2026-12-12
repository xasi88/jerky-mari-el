// Главная страница: собирает графики из цифр js/dannye.js и включает движение.
import { D } from './dannye.js?v=543b6d1e';
import { chislo } from './raschet.js?v=543b6d1e';
import { polosy, pachka, zhiteli, komplekty, okupaemost, kalkulyator, podskazki } from './grafiki.js?v=543b6d1e';
import { tema, menyu, skrab } from './dvizhenie.js?v=543b6d1e';

const g = (imya) => document.querySelector(`[data-g="${imya}"]`);
const desyat = (x) => chislo(x, 1);
const pometka = { p: 'Проверено', v: 'По выдержке', o: 'Оценка', r: 'Расчёт' };

tema();
menyu();

polosy(g('rost'), D.rost.map((r) => ({ ...r, t: r.t || `+${r.v}%` })), { max: 65 });
polosy(g('emkost'), D.emkost, { max: 50 });
zhiteli(g('zhiteli'));
polosy(g('ceny'), D.ceny.map((r) => ({ ...r, tip: pometka[r.m] })), { max: 1300, ed: ' руб.' });
polosy(g('tochki'), D.tochki, { max: 150 });
polosy(g('den'), D.den, { max: 2.6, fmt: desyat, ed: ' ч' });
komplekty(g('komplekty-knopki'), g('komplekty'));
polosy(g('start'), D.start, { max: 270000, ed: ' руб.' });
pachka(g('pachka'));
kalkulyator();
okupaemost(g('okup'), g('okup-tablica'));
polosy(g('dolya'), D.dolya.map((r) => ({ ...r, t: `${desyat(r.ot)}-${desyat(r.do)}%` })), { max: 17, cel: D.dolyaCel });
polosy(g('dokumenty'), D.dokumenty, { max: 60000, ed: ' руб.' });
polosy(g('shtrafy'), D.shtrafy, { max: 50000, ed: ' руб.' });
polosy(g('nalogi'), D.nalogi, { max: 31000, ed: ' руб.' });
polosy(g('rabotnik'), D.rabotnik.map((r) => ({ ...r, t: r.t ? r.t + ' руб.' : null })), { max: 50000, ed: ' руб.' });

podskazki();
skrab();
