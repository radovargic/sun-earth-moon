/* Približné efemeridy Slnka a Mesiaca podľa Paula Schlytera, prepis z Pythonu (astronomia.py, simulacia.py).
   Zdroj: https://stjarnhimlen.se/comp/ppcomp.html
   Čas t = UTC dni od Unix epochy. Bez závislosti na stránke, dá sa testovať v Node. */
(function (root) {
  'use strict';

  const TAU = 2 * Math.PI, RAD = Math.PI / 180, MONTH = 29.53059, DAY = 86400000;
  const ZONE = 'Europe/Bratislava';
  const mod = (x, m) => ((x % m) + m) % m;
  const sind = (x) => Math.sin(x * RAD);
  const cosd = (x) => Math.cos(x * RAD);
  const wrap = (x) => mod(x + Math.PI, TAU) - Math.PI;
  const unit = (x) => Math.max(-1, Math.min(1, x));
  const pad = (n, width = 2) => String(n).padStart(width, '0');

  /** Chyba s kľúčom prekladu, text doplní rozhranie. */
  function fail(key) {
    const error = new Error(key);
    error.key = key;
    throw error;
  }

  // ---- Miestny čas -------------------------------------------------------

  const zoneFormat = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  });

  /** Posun pásma voči UTC v ms. */
  function offsetAt(ms) {
    const p = {};
    for (const { type, value } of zoneFormat.formatToParts(ms)) p[type] = Number(value);
    const whole = Math.floor(ms / 1000) * 1000;
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - whole;
  }

  /** Miestne údaje: dátum, čas, desatinná hodina a skratka pásma. */
  function localParts(t) {
    const ms = Math.round(t * DAY), offset = offsetAt(ms);
    const d = new Date(ms + offset);
    return {
      year: d.getUTCFullYear(),
      date: `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
      time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
      hour: mod(ms + offset, DAY) / 3600000,
      zone: { 0: 'GMT', 60: 'CET', 120: 'CEST' }[offset / 60000] || `UTC+${offset / 3600000}`,
    };
  }

  /** Miestny čas RRRR-MM-DDTHH:MM[:SS] na t. Pri opakovanej hodine platí prvý výskyt. */
  function fromLocal(value) {
    const wall = Date.parse(value + 'Z');
    if (!Number.isFinite(wall)) fail('errorDate');
    const candidates = [wall - DAY / 8, wall + DAY / 8]
      .map(offsetAt)
      .filter((offset) => offsetAt(wall - offset) === offset)
      .map((offset) => wall - offset);
    if (!candidates.length) fail('errorGap'); // hodina vynechaná pri prechode na letný čas
    return Math.min(...candidates) / DAY;
  }

  function validateTime(t) {
    if (!Number.isFinite(t)) fail('errorDate');
    const { year } = localParts(t);
    if (year < 1900 || year > 2100) fail('errorRange');
  }

  function parseLocal(value) {
    const t = fromLocal(value);
    validateTime(t);
    return t;
  }

  // ---- Efemeridy ---------------------------------------------------------

  function orbit(meanAnomaly, e, a = 1) {
    const M = mod(meanAnomaly, 360) * RAD;
    let E = M;
    for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return [Math.atan2(y, x), Math.hypot(x, y)];
  }

  function ephemeris(t, tilt = null) {
    const d = t - 10956; // 2000 Jan 0.0 UTC
    const eps = tilt === null ? 23.4393 - 3.563e-7 * d : tilt;
    const ws = 282.9404 + 4.70935e-5 * d, Ms = 356.0470 + 0.9856002585 * d;
    const [vs, rs] = orbit(Ms, 0.016709 - 1.151e-9 * d);
    const slon = mod(vs + ws * RAD, TAU);

    const N = 125.1228 - 0.0529538083 * d, wm = 318.0634 + 0.1643573223 * d, Mm = 115.3654 + 13.0649929509 * d;
    const orbitMoon = orbit(Mm, 0.0549, 60.2666);
    let rm = orbitMoon[1];
    const u = orbitMoon[0] + wm * RAD;
    const x = rm * (cosd(N) * Math.cos(u) - sind(N) * Math.sin(u) * cosd(5.1454));
    const y = rm * (sind(N) * Math.cos(u) + cosd(N) * Math.sin(u) * cosd(5.1454));
    const z = rm * Math.sin(u) * sind(5.1454);
    let mlon = Math.atan2(y, x) / RAD, mlat = Math.atan2(z, Math.hypot(x, y)) / RAD;

    // Hlavné perturbácie mesačnej dráhy
    const D = Mm + wm + N - Ms - ws, F = Mm + wm;
    mlon += -1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms)
      - 0.059 * sind(2 * Mm - 2 * D) - 0.057 * sind(Mm - 2 * D + Ms) + 0.053 * sind(Mm + 2 * D)
      + 0.046 * sind(2 * D - Ms) + 0.041 * sind(Mm - Ms) - 0.035 * sind(D)
      - 0.031 * sind(Mm + Ms) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(Mm - 4 * D);
    mlat += -0.173 * sind(F - 2 * D) - 0.055 * sind(Mm - F - 2 * D) - 0.046 * sind(Mm + F - 2 * D)
      + 0.033 * sind(F + 2 * D) + 0.017 * sind(2 * Mm + F);
    rm += -0.58 * cosd(Mm - 2 * D) - 0.46 * cosd(2 * D);
    mlon = mod(mlon * RAD, TAU);
    mlat *= RAD;

    const equatorial = (lon, lat, radius) => {
      const ex = radius * Math.cos(lon) * Math.cos(lat);
      const ey = radius * Math.sin(lon) * Math.cos(lat);
      const ez = radius * Math.sin(lat);
      const qy = ey * cosd(eps) - ez * sind(eps), qz = ey * sind(eps) + ez * cosd(eps);
      return { vector: [ex, qy, qz], ra: Math.atan2(qy, ex), dec: Math.atan2(qz, Math.hypot(ex, qy)) };
    };

    const sunDistance = rs * 23454.79;
    const phase = mod(mlon - slon, TAU);
    const cosElongation = Math.cos(mlat) * Math.cos(phase);
    // Fázový uhol pri Mesiaci (konečná vzdialenosť Slnka)
    const separation = Math.sqrt(sunDistance ** 2 + rm ** 2 - 2 * sunDistance * rm * cosElongation);
    const illumination = (1 + (rm - sunDistance * cosElongation) / separation) / 2;
    let diskPhase = Math.acos(unit(1 - 2 * illumination));
    if (phase > Math.PI) diskPhase = TAU - diskPhase;
    return {
      sun: equatorial(slon, 0, sunDistance), moon: equatorial(mlon, mlat, rm),
      phase, illumination, diskPhase, slon, tilt: eps,
      sidereal: mod(280.46061837 + 360.98564736629 * (t - 10957.5), 360) * RAD,
    };
  }

  /** Poloha telesa na miestnej oblohe vrátane paralaxy pozorovateľa na guľovej Zemi. */
  function horizontal(body, lst, latitude) {
    const phi = latitude * RAD;
    const x = body.vector[0] - Math.cos(phi) * Math.cos(lst);
    const y = body.vector[1] - Math.cos(phi) * Math.sin(lst);
    const z = body.vector[2] - Math.sin(phi);
    let east = -x * Math.sin(lst) + y * Math.cos(lst);
    const meridian = x * Math.cos(lst) + y * Math.sin(lst);
    let north = -meridian * Math.sin(phi) + z * Math.cos(phi);
    let up = meridian * Math.cos(phi) + z * Math.sin(phi);
    const length = Math.sqrt(east * east + north * north + up * up);
    east /= length;
    north /= length;
    up /= length;
    return {
      east, north, y: up, altitude: Math.asin(unit(up)), azimuth: mod(Math.atan2(east, north), TAU),
      zenith: Math.abs(up) > 1 - 1e-10, dec: body.dec,
    };
  }

  function skyAt(t, latitude, longitude, tilt = null) {
    const e = ephemeris(t, tilt), lst = e.sidereal + longitude * RAD;
    return { e, sun: horizontal(e.sun, lst, latitude), moon: horizontal(e.moon, lst, latitude) };
  }

  /** Najbližší okamih zadanej fázy (0 nov, 0.5 spln), približne ±15 dní. */
  function seekPhase(t, fraction) {
    const target = mod(fraction, 1) * TAU;
    const solve = (seed) => {
      for (let i = 0; i < 12; i++) {
        const delta = wrap(ephemeris(seed).phase - target);
        const rate = wrap(ephemeris(seed + 0.01).phase - ephemeris(seed - 0.01).phase) / 0.02;
        seed -= Math.max(-16, Math.min(16, delta / rate));
        if (Math.abs(delta) < 1e-10) break;
      }
      return seed;
    };
    // Mesiac sa pohybuje nerovnomerne, preto treba porovnať aj susedné lunácie.
    const center = solve(t);
    return [center, solve(center - MONTH), solve(center + MONTH)]
      .reduce((best, value) => (Math.abs(value - t) < Math.abs(best - t) ? value : best));
  }

  /** Deň, v ktorom je pri rovnakom miestnom čase fáza najbližšie k zadanej; mení sa iba dátum. */
  function seekPhaseDay(t, fraction) {
    const exact = seekPhase(t, fraction), { time } = localParts(t);
    let best = null, failure = null;
    for (const shift of [-1, 0, 1]) {
      try {
        const value = parseLocal(`${localParts(exact + shift).date}T${time}`);
        if (best === null || Math.abs(value - exact) < Math.abs(best - exact)) best = value;
      } catch (error) { failure = error; } // hodina vynechaná pri letnom čase alebo koniec rozsahu
    }
    if (best === null) throw failure;
    return best;
  }

  /** Skutočný čas v dňoch od posledného novu. */
  function ageDays(t) {
    const { phase } = ephemeris(t);
    if (Math.min(phase, TAU - phase) < 1e-8) return 0;
    const estimate = t - phase / TAU * MONTH;
    let newMoon = seekPhase(estimate, 0);
    if (newMoon > t + 1e-7) newMoon = seekPhase(estimate - MONTH, 0);
    return Math.max(0, t - newMoon);
  }

  /** Východy, západy a dráhy oboch telies počas miestneho dňa. */
  function computeDay(date, latitude, longitude, tilt) {
    const next = new Date(Date.parse(date + 'T00:00Z') + DAY).toISOString().slice(0, 10);
    const t0 = fromLocal(date + 'T00:00'), t1 = fromLocal(next + 'T00:00');
    const steps = Math.round((t1 - t0) * 144); // deň zmeny času má 23 alebo 25 hodín
    const samples = [];
    for (let i = 0; i <= steps; i++) {
      const t = t0 + (t1 - t0) * i / steps, { sun, moon } = skyAt(t, latitude, longitude, tilt);
      samples.push({ t, sun, moon });
    }
    const day = { sunrise: [], sunset: [], moonrise: [], moonset: [], paths: {} };
    for (const name of ['sun', 'moon']) {
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1][name].y, b = samples[i][name].y;
        if ((a >= 0) === (b >= 0)) continue;
        let lo = samples[i - 1].t, hi = samples[i].t;
        const rising = b > a;
        for (let k = 0; k < 22; k++) {
          const mid = (lo + hi) / 2;
          if ((skyAt(mid, latitude, longitude, tilt)[name].y >= 0) === rising) hi = mid;
          else lo = mid;
        }
        const event = (lo + hi) / 2;
        if (event < t1 - 1e-9) day[name + (rising ? 'rise' : 'set')].push(localParts(event).hour);
      }
      day.paths[name] = samples.map((s) => ({ altitude: s[name].altitude, azimuth: s[name].azimuth }));
    }
    day.timeline = samples.map((s, i) => ({
      hour: i === steps ? 24 : localParts(s.t).hour, sun: s.sun.altitude, moon: s.moon.altitude,
    }));
    const above = samples.filter((s) => s.sun.y >= 0).length;
    day.solarStatus = above === samples.length ? 'polarDay' : above === 0 ? 'polarNight' : '';
    return day;
  }

  const dayCache = new Map();
  function dayData(date, latitude, longitude, tilt = null) {
    const key = [date, latitude, longitude, tilt].join('|');
    if (!dayCache.has(key)) {
      if (dayCache.size >= 64) dayCache.delete(dayCache.keys().next().value);
      dayCache.set(key, computeDay(date, latitude, longitude, tilt));
    }
    return dayCache.get(key);
  }

  const PHASES = ['new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'full', 'waningGibbous', 'lastQuarter', 'waningCrescent'];
  function phaseKey(fraction) {
    const quarter = Math.round(fraction * 4);
    if (Math.abs(fraction - quarter / 4) < 0.008) return PHASES[quarter % 4 * 2];
    return PHASES[Math.floor(fraction * 4) * 2 + 1];
  }

  /** Smer k Slnku premietnutý do roviny mesačného disku; uhol plátna voči miestnemu obzoru. */
  function limbRotation(sun, moon, phase) {
    const a = moon.azimuth, h = moon.altitude;
    const right = sun.east * Math.cos(a) - sun.north * Math.sin(a);
    const up = -sun.east * Math.sin(h) * Math.sin(a) - sun.north * Math.sin(h) * Math.cos(a) + sun.y * Math.cos(h);
    if (Math.hypot(right, up) < 1e-10 || moon.zenith) return 0;
    return Math.atan2(-up, right) - (Math.sin(phase) >= 0 ? 0 : Math.PI);
  }

  /** Pohľad pozorovateľa v rovine ekliptiky (schéma 01), uhly od smeru k Slnku proti smeru hodín.
      Obzor pretína ekliptiku v dvoch protiľahlých bodoch, preto je viditeľná vždy presne polovica roviny:
      do 90° na obe strany od priemetu zenitu. Slnko je v nej práve vtedy, keď je nad obzorom. */
  function eclipticView(e, longitude, latitude) {
    const lst = e.sidereal + longitude * RAD, z = sind(latitude);
    const x = cosd(latitude) * Math.cos(lst), y = cosd(latitude) * Math.sin(lst);
    const zenithY = y * cosd(e.tilt) + z * sind(e.tilt);
    const lon = Math.atan2(zenithY, x);
    /** Bod povrchu (šírka v stupňoch, hviezdny čas v radiánoch) v schéme: x k Slnku, y hore, z k pozorovateľovi schémy. */
    const point = (lat, sidereal) => {
      const px = cosd(lat) * Math.cos(sidereal), py = cosd(lat) * Math.sin(sidereal), pz = sind(lat);
      const qy = py * cosd(e.tilt) + pz * sind(e.tilt), cs = Math.cos(e.slon), sn = Math.sin(e.slon);
      return { x: px * cs + qy * sn, y: qy * cs - px * sn, z: pz * cosd(e.tilt) - py * sind(e.tilt) };
    };
    return {
      point,
      place: point(latitude, lst),
      north: point(90, 0),
      angle: mod(lon - e.slon, TAU),
      radius: Math.hypot(x, zenithY), // priemet polohy na povrchu, Zem má polomer 1
      east: Math.sin(lon) * Math.sin(lst) + Math.cos(lon) * cosd(e.tilt) * Math.cos(lst), // východná zložka smeru angle + 90°
    };
  }

  // ---- Pohľad ďalekohľadom ------------------------------------------------

  const SUN_RADIUS = 109.12, MOON_RADIUS = 0.2725; // v polomeroch Zeme
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const plus = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const times = (a, k) => a.map((v) => v * k);
  const direction = (a) => times(a, 1 / Math.hypot(...a));
  const eclipticPole = (tilt) => [0, -sind(tilt), cosd(tilt)];

  /** Oprava polohy Mesiaca (pár oblúkových minút), aby počas maxima sedela vzdialenosť gama z katalógu NASA. */
  function eclipseShift(eclipse, tilt) {
    const offset = (t) => {
      const e = ephemeris(t, tilt), axis = direction(e.sun.vector), along = dot(e.moon.vector, axis);
      return { e, axis, along: Math.abs(along), across: plus(e.moon.vector, axis, -along) };
    };
    const { e, axis, along, across } = offset(eclipse.t);
    const motion = plus(offset(eclipse.t + 0.01).across, offset(eclipse.t - 0.01).across, -1);
    let north = direction(cross(axis, motion));
    if (dot(north, eclipticPole(e.tilt)) < 0) north = times(north, -1);
    const target = eclipse.gamma * (eclipse.body === 'S' ? 1 - along / Math.hypot(...e.sun.vector) : 1);
    return plus(times(north, target), across, -1);
  }

  /** Časť plochy kruhu s polomerom r, ktorú zakrýva kruh s polomerom R vo vzdialenosti d. */
  function overlap(r, R, d) {
    if (d >= r + R) return 0;
    if (d <= Math.abs(R - r)) return R >= r ? 1 : (R / r) ** 2;
    const a = Math.acos(unit((d * d + r * r - R * R) / (2 * d * r))), b = Math.acos(unit((d * d + R * R - r * r) / (2 * d * R)));
    return (r * r * (a - Math.sin(2 * a) / 2) + R * R * (b - Math.sin(2 * b) / 2)) / (Math.PI * r * r);
  }

  /** Skutočné veľkosti a polohy v zornom poli, v radiánoch od stredu cieľa ('sun' | 'moon'): x doprava (západ), y hore (sever).
      Telesá mimo okolia cieľa sú null. */
  function telescope(t, latitude, longitude, tilt, targetName, eclipse = null) {
    const e = ephemeris(t, tilt), lst = e.sidereal + longitude * RAD;
    const zenith = [cosd(latitude) * Math.cos(lst), cosd(latitude) * Math.sin(lst), sind(latitude)];
    const flat = 0.99330562, n = 1 / Math.sqrt(1 - (1 - flat) * zenith[2] ** 2); // sploštená Zem
    const observer = [zenith[0] * n, zenith[1] * n, zenith[2] * n * flat];
    let moonVector = e.moon.vector;
    if (eclipse) {
      const weight = Math.max(0, Math.min(1, (1 - Math.abs(t - eclipse.t)) / 0.8)); // ďalej od zatmenia oprava plynule zmizne
      if (weight) moonVector = plus(moonVector, eclipseShift(eclipse, tilt), weight);
    }
    const toSun = plus(e.sun.vector, observer, -1), toMoon = plus(moonVector, observer, -1);
    const target = direction(targetName === 'sun' ? toSun : toMoon);
    const up = direction(plus([0, 0, 1], target, -target[2])), right = cross(target, up);
    const project = (v) => {
      const d = direction(v), depth = dot(d, target);
      return depth < 0.99 ? null : { x: dot(d, right) / depth, y: dot(d, up) / depth };
    };
    const turn = (v) => Math.atan2(dot(v, right), dot(v, up)); // od smeru hore v smere hodín
    const angle = turn(eclipticPole(e.tilt));
    const apart = (a, b) => Math.atan2(Math.hypot(...cross(a, b)), dot(a, b));

    const sunDistance = Math.hypot(...e.sun.vector), moonDistance = Math.hypot(...moonVector);
    const sunRadius = Math.asin(SUN_RADIUS / Math.hypot(...toSun)), moonRadius = Math.asin(MOON_RADIUS / Math.hypot(...toMoon));
    // Tieň Zeme vo vzdialenosti Mesiaca, zväčšený o atmosféru (Danjon)
    const toShadow = plus(times(e.sun.vector, -moonDistance / sunDistance), observer, -1), shadowDistance = Math.hypot(...toShadow);
    const umbra = (1.01 - moonDistance * (SUN_RADIUS - 1) / sunDistance) / shadowDistance;
    const penumbra = (1.01 + moonDistance * (SUN_RADIUS + 1) / sunDistance) / shadowDistance;
    const light = direction(plus(toSun, toMoon, -1));

    const sunPlace = project(toSun), moonPlace = project(toMoon), shadowPlace = project(toShadow);
    const sunGap = apart(toSun, toMoon), shadowGap = apart(toShadow, toMoon);
    return {
      sun: sunPlace && { ...sunPlace, r: sunRadius, angle },
      moon: moonPlace && { ...moonPlace, r: moonRadius, angle, light: turn(light), facing: -dot(light, direction(toMoon)) },
      shadow: shadowPlace && { ...shadowPlace, umbra, penumbra },
      horizon: { altitude: Math.asin(unit(dot(target, zenith))), x: dot(zenith, right), y: dot(zenith, up) },
      radius: targetName === 'sun' ? sunRadius : moonRadius,
      solar: {
        gap: sunGap / sunRadius, covered: overlap(sunRadius, moonRadius, sunGap),
        magnitude: (sunRadius + moonRadius - sunGap) / (2 * sunRadius),
        kind: sunGap >= sunRadius + moonRadius ? '' : sunGap <= moonRadius - sunRadius ? 'T' : sunGap <= sunRadius - moonRadius ? 'A' : 'P',
      },
      lunar: {
        covered: overlap(moonRadius, umbra, shadowGap), magnitude: (umbra + moonRadius - shadowGap) / (2 * moonRadius),
        kind: shadowGap >= penumbra + moonRadius ? '' : shadowGap >= umbra + moonRadius ? 'N' : shadowGap <= umbra - moonRadius ? 'T' : 'P',
      },
    };
  }

  /** Úplný stav simulácie v čase t; texty sú kľúče prekladov. */
  function model(t, latitude = 48.15, longitude = 17.107, tilt = null) {
    validateTime(t);
    const local = localParts(t), { e, sun, moon } = skyAt(t, latitude, longitude, tilt);
    moon.rotation = limbRotation(sun, moon, e.phase);
    const season = (Math.floor(e.slon / (TAU / 4)) + (latitude < 0 ? 2 : 0)) % 4;
    return {
      t, latitude, longitude, sun, moon, local, tilt: e.tilt,
      phase: e.phase, diskPhase: e.diskPhase, phaseKey: phaseKey(e.phase / TAU),
      illumination: e.illumination, age: ageDays(t), sunLongitude: e.slon,
      view: eclipticView(e, longitude, latitude),
      observer: mod(e.sidereal + longitude * RAD - e.sun.ra, TAU),
      season: ['spring', 'summer', 'autumn', 'winter'][season],
      ...dayData(local.date, latitude, longitude, tilt),
    };
  }

  const api = { TAU, RAD, MONTH, parseLocal, localParts, ephemeris, skyAt, seekPhase, seekPhaseDay, ageDays, dayData, telescope, model };
  root.Astronomy = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
