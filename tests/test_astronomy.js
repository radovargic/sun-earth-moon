// node tests/test_astronomy.js
const assert = require('assert');
const A = require('../js/astronomy.js');
const reference = require('./reference.json');

// 1. Zhoda s pôvodnou verziou v Pythone
const NAMES = {
  new: 'Nov', waxingCrescent: 'Dorastajúci kosáčik', firstQuarter: 'Prvá štvrť', waxingGibbous: 'Dorastajúci Mesiac',
  full: 'Spln', waningGibbous: 'Ubúdajúci Mesiac', lastQuarter: 'Posledná štvrť', waningCrescent: 'Ubúdajúci kosáčik',
  spring: 'Jar', summer: 'Leto', autumn: 'Jeseň', winter: 'Zima', polarDay: 'Polárny deň', polarNight: 'Polárna noc', '': '',
};
const near = (a, b, eps, what) => assert(Math.abs(a - b) <= eps, `${what}: ${a} ≠ ${b}`);
for (const r of reference) {
  const m = A.model(A.parseLocal(r.local), r.lat, r.lon, r.setTilt);
  const id = JSON.stringify([r.local, r.lat, r.lon, r.setTilt]);
  near(m.t, r.t, 1e-9, id);
  assert.deepStrictEqual([NAMES[m.phaseKey], NAMES[m.season], m.local.zone, NAMES[m.solarStatus], m.timeline.length],
    [r.name, r.season, r.zone, r.status, r.samples], id);
  const values = [m.phase, m.diskPhase, m.illumination, m.age, m.observer, m.tilt, m.sunLongitude, m.local.hour,
    ...['sun', 'moon'].flatMap((b) => ['east', 'north', 'y', 'altitude', 'azimuth', 'dec'].map((k) => m[b][k])), m.moon.rotation];
  values.forEach((v, i) => near(v, r.values[i], 1e-6, `${id} hodnota ${i}`));
  [m.sunrise, m.sunset, m.moonrise, m.moonset].forEach((list, i) => {
    assert.strictEqual(list.length, r.events[i].length, `${id} udalosť ${i}`);
    list.forEach((h, k) => near(h, r.events[i][k], 1e-4, `${id} udalosť ${i}`));
  });
}

// 2. Hlavné fázy podľa NASA SKYCAL 2026 (UTC), tolerancia 45 minút
for (const [utc, target] of [['2026-11-09T07:02Z', 0], ['2026-11-17T11:48Z', 0.25], ['2026-11-24T14:53Z', 0.5], ['2026-11-01T20:28Z', 0.75]]) {
  const expected = Date.parse(utc) / 86400000;
  near(A.seekPhase(expected, target), expected, 45 / 1440, utc);
}

// 3. Letný čas a rozsah dátumov
assert.throws(() => A.parseLocal('2026-03-29T02:30'), { key: 'errorGap' });
assert.throws(() => A.parseLocal('1899-12-31T12:00'), { key: 'errorRange' });
assert.throws(() => A.parseLocal('2101-01-01T00:00'), { key: 'errorRange' });
assert.strictEqual(A.dayData('2026-03-29', 48.15, 17.107).timeline.length, 23 * 6 + 1);
assert.strictEqual(A.dayData('2026-10-25', 48.15, 17.107).timeline.length, 25 * 6 + 1);

// 4. Viditeľná polovica v schéme 01 súhlasí s mapou oblohy
let moonDiffers = 0, checks = 0;
for (const lat of [-90, -80, -33.93, 0, 48.15, 70, 90]) {
  for (let i = 0; i < 2000; i++) {
    const m = A.model(A.parseLocal('2026-01-01T00:00') + i * 0.1827, lat, 17.107);
    if (Math.abs(m.sun.y) > 1e-3) assert.strictEqual(Math.cos(m.view.angle) > 0, m.sun.y > 0, `Slnko, šírka ${lat}, krok ${i}`);
    checks++;
    if ((Math.cos(m.view.angle - m.phase) > 0) !== m.moon.y > 0) {
      moonDiffers++;
      assert(Math.abs(m.moon.altitude) < 7 * A.RAD, `Mesiac, šírka ${lat}, krok ${i}`); // šírka Mesiaca do 5,3° a paralaxa do 1°
    }
  }
}
console.log(`Viditeľná polovica: Slnko súhlasí vždy, Mesiac sa líši v ${(100 * moonDiffers / checks).toFixed(1)} % prípadov, vždy tesne pri obzore`);

// 5. Zemeguľa v schéme 01: bod pozorovateľa sedí s viditeľnou polovicou a s polohou osi
for (let i = 0; i < 400; i++) {
  const t = A.parseLocal('2026-01-01T00:00') + i * 0.913;
  for (const lat of [-90, -48.15, 0, 48.15, 90]) {
    const { view, tilt } = A.model(t, lat, 17.107), p = view.place, n = view.north;
    assert(Math.abs(p.x - view.radius * Math.cos(view.angle)) < 1e-9 && Math.abs(p.y - view.radius * Math.sin(view.angle)) < 1e-9);
    assert(Math.abs(Math.hypot(n.x, n.y) - Math.sin(tilt * A.RAD)) < 1e-9);
    assert(Math.abs(p.x * n.x + p.y * n.y + p.z * n.z - Math.sin(lat * A.RAD)) < 1e-9);
  }
}
for (const [day, x] of [['2026-06-21T12:00', 1], ['2026-12-21T12:00', -1]]) { // v júni je sever naklonený k Slnku
  const n = A.model(A.parseLocal(day), 0, 0).view.north;
  assert(n.x * x > 0.39 && Math.abs(n.y) < 0.02, day);
}

// 6. Posuvník fázy mení iba dátum, čas dňa ostáva a fáza je do pol dňa od žiadanej
for (let i = 0; i < 1500; i++) {
  const t = A.parseLocal('2026-01-01T00:07:31') + i * 0.7313, fraction = (i * 0.137) % 1;
  const day = A.seekPhaseDay(t, fraction), exact = A.seekPhase(t, fraction);
  assert.strictEqual(A.localParts(day).time, A.localParts(t).time);
  const limit = A.localParts(t).time.startsWith('02:') ? 1.05 : 0.55; // deň s vynechanou hodinou sa preskočí
  assert(Math.abs(day - exact) < limit, `${i}: ${day - exact}`);
}
// Ťahanie posuvníka po kroku 0,5 nepreskočí žiadny deň ani sa nevráti
for (let month = 0; month < 40; month++) {
  let t = A.seekPhaseDay(A.parseLocal('2026-01-10T14:29') + month * A.MONTH, 0.01);
  for (let age = 0.5; age <= 29.5; age += 0.5) {
    const next = A.seekPhaseDay(t, age / A.MONTH), days = Math.round(next - t);
    assert(days === 0 || days === 1, `lunácia ${month}, vek ${age}: ${days}`);
    t = next;
  }
}
{ // 29. 3. 2026 o 02:30 neexistuje
  const gap = A.seekPhaseDay(A.parseLocal('2026-03-28T02:30'), A.ephemeris(A.parseLocal('2026-03-29T03:00')).phase / A.TAU);
  assert.strictEqual(A.localParts(gap).time, '02:30:00');
}

// 7. Zatmenia: v danom čase a mieste ich model naozaj ukazuje
const E = require('../js/eclipses.js');
for (const e of E.list) {
  const { sun, moon } = A.model(e.t, e.latitude, e.longitude), id = `${new Date(e.t * 86400000).toISOString()} ${e.body}${e.kind}`;
  const separation = Math.acos(Math.min(1, Math.sin(sun.altitude) * Math.sin(moon.altitude)
    + Math.cos(sun.altitude) * Math.cos(moon.altitude) * Math.cos(sun.azimuth - moon.azimuth))) / A.RAD;
  if (e.body === 'S') assert(separation < (e.kind === 'P' ? 0.5 : 0.1) && sun.altitude > -0.5 * A.RAD, `${id}: ${separation}`);
  else assert(separation > 178.4 && moon.altitude > 89 * A.RAD, `${id}: ${separation}`);
  assert(e.place.en && e.place.sk, id);
}
// 8. Ďalekohľad: druh a veľkosť zatmenia ako v katalógu NASA, o deň skôr a neskôr žiadne zatmenie
let worst = 0;
for (const e of E.list) {
  const id = `${new Date(e.t * 86400000).toISOString()} ${e.body}${e.kind}`, key = e.body === 'S' ? 'solar' : 'lunar';
  const look = (t) => A.telescope(t, e.latitude, e.longitude, null, e.body === 'S' ? 'sun' : 'moon', E.near(t))[key];
  const best = look(e.t);
  assert.strictEqual(best.kind, e.kind === 'H' ? 'T' : e.kind, `${id}: ${JSON.stringify(best)}`);
  if (e.body === 'M' || e.kind === 'P') {
    worst = Math.max(worst, Math.abs(best.magnitude - e.magnitude));
    assert(Math.abs(best.magnitude - e.magnitude) < 0.03, `${id}: ${best.magnitude} ${e.magnitude}`);
  }
  for (const shift of [-0.99, -0.3, 0.3, 0.99]) assert.strictEqual(look(e.t + shift).kind, '', id);
}
console.log(`Ďalekohľad: druh zatmenia sedí vždy, veľkosť sa líši najviac o ${worst.toFixed(3)}`);
assert(E.list.every((e, i) => !i || e.t > E.list[i - 1].t));
const listed = E.around(Date.parse('2026-12-24T12:00Z') / 86400000);
assert(listed.past.length === 10 && listed.future.length === 10);
assert.strictEqual(new Date(listed.past[0].t * 86400000).toISOString().slice(0, 10), '2026-08-28');
assert.strictEqual(new Date(listed.future[0].t * 86400000).toISOString().slice(0, 10), '2027-02-06');
console.log(`Zatmenia: ${E.list.length} súhlasí s modelom`);

const start = Date.now();
const t0 = A.parseLocal('2026-01-01T00:00');
for (let i = 0; i < 365; i++) A.model(t0 + i);
console.log(`OK: ${reference.length} prípadov zhodných s Pythonom, NASA fázy, letný čas (${((Date.now() - start) / 365).toFixed(1)} ms na deň)`);
