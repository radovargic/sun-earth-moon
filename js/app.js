(function () {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const { TAU, RAD, MONTH, parseLocal, seekPhase, seekPhaseDay, localParts, telescope, model } = window.Astronomy;
  const { t: tr, number } = window.I18n;

  /** Aktuálny okamih v dňoch od 1. 1. 1970 UTC. Mimo rokov 1900–2100 (zle nastavené hodiny) platí pevný dátum. */
  const now = () => {
    const t = Date.now() / 86400000;
    try { model(t); return t; } catch (e) { return parseLocal('2026-11-01T18:00'); }
  };

  let latitude = 48.15, longitude = 17.107, tilt = null; // tilt null = skutočný sklon pre dátum
  let time = now(), state = null, playing = false; // beh spustí až Play alebo medzerník
  let last = performance.now(), errorKey = '';

  // ---- Kreslenie ---------------------------------------------------------

  const clock = (hour) => {
    const m = Math.round(hour * 60) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };

  /** Pripraví plátno; null, ak je práve skryté. */
  function setup(selector) {
    const canvas = $(selector), { width, height } = canvas.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (!width) return null;
    canvas.width = Math.round(width * d);
    canvas.height = Math.round(height * d);
    const c = canvas.getContext('2d');
    c.scale(d, d);
    return [c, width, height];
  }

  function text(c, value, x, y, size = 14, color = '#a8bbd6', align = 'left', maxWidth) {
    c.fillStyle = color;
    c.font = `${size}px system-ui, sans-serif`;
    c.textAlign = align;
    c.fillText(value, x, y, maxWidth);
  }

  function line(c, x, y, X, Y, color, width = 1, dash = []) {
    c.beginPath();
    c.setLineDash(dash);
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    c.setLineDash([]);
  }

  function circle(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }

  /** Guľa osvetlená sprava, kde je v schémach Slnko. */
  function litBall(c, x, y, r, dark, light) {
    circle(c, x, y, r, dark);
    c.beginPath();
    c.arc(x, y, r, -Math.PI / 2, Math.PI / 2);
    c.fillStyle = light;
    c.fill();
  }

  function sun(c, x, y, r) {
    const glow = c.createRadialGradient(x, y, r * 0.6, x, y, r * 1.9);
    glow.addColorStop(0, '#ffc75a99');
    glow.addColorStop(1, '#ffc75a00');
    circle(c, x, y, r * 1.9, glow);
    circle(c, x, y, r, '#ffd675');
  }

  function moon(c, x, y, r, phase, rotation) {
    const side = Math.sin(phase) >= 0 ? 1 : -1, terminator = side * Math.cos(phase);
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    circle(c, 0, 0, r, '#26314a');
    c.beginPath();
    // okraj disku zhora nadol, potom hranica svetla späť nahor
    for (let i = 0; i <= 140; i++) {
      const y1 = i <= 70 ? i / 35 - 1 : 3 - i / 35;
      const half = Math.sqrt(Math.max(0, 1 - y1 * y1));
      c.lineTo(r * half * (i <= 70 ? side : terminator), r * y1);
    }
    c.closePath();
    c.fillStyle = '#edf0dc';
    c.fill();
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.strokeStyle = '#70809b';
    c.lineWidth = 1;
    c.stroke();
    c.restore();
  }

  const AXIS = '#7dea8f'; // os otáčania Zeme vo všetkých schémach

  function drawScene(s, sunView) {
    const target = setup('#scene');
    if (!target) return;
    const [c, w, h] = target, compact = w < 430;
    drawSystem(c, s, compact ? w : w * 0.49, h, compact);
    drawSkyMap(c, s, w, h, compact, sunView);
  }

  function drawSystem(c, s, split, h, compact) {
    const cx = split * (compact ? 0.37 : 0.48), cy = compact ? 174 : 205;
    const R = Math.min(split * 0.27, 110), er = compact ? 32 : 38, sx = split - 30;
    drawVisibleSky(c, s.view, cx, cy, sx - cx + 60, [0, 35, split, (compact ? 298 : h - 58) - 35]);
    text(c, tr('cSystem'), 12, 25, 11, '#7fe0d4');
    sun(c, sx, cy, 28);
    text(c, tr('cSun'), sx, cy + 53, 12, '#ffd675', 'center');
    for (const dy of [-57, 0, 57]) {
      line(c, sx - 34, cy + dy, cx - R - 25, cy + dy, '#ffd67525');
      text(c, '‹', cx - R - 22, cy + dy + 5, 18, '#bba66d');
    }
    c.beginPath();
    c.arc(cx, cy, R, 0, TAU);
    c.strokeStyle = '#536785';
    c.setLineDash([4, 6]);
    c.stroke();
    c.setLineDash([]);

    litBall(c, cx, cy, er, '#153c5a', '#53adce');
    text(c, tr('cEarth'), cx, cy + er + 20, 12, '#b6dce8', 'center');
    const mx = cx + R * Math.cos(s.phase), my = cy - R * Math.sin(s.phase);
    line(c, cx, cy, mx, my, '#b5c7de55', 1, [3, 5]);
    litBall(c, mx, my, 15, '#344259', '#edf0dc');
    text(c, tr('cMoon'), mx, my + (my > cy ? 32 : -25), 11, '#d9e4f4', 'center');

    drawGlobe(c, s, cx, cy, er);
    const legend = compact ? 350 : h - 3;
    text(c, tr('cObserver'), 20, legend - 38, 12, '#ff9b9b');
    text(c, tr('cAxis'), 20 + c.measureText(tr('cObserver')).width + 18, legend - 38, 12, AXIS);
    c.fillStyle = '#ff8d8d55';
    c.fillRect(20, legend - 28, 9, 9);
    text(c, tr('cVisible'), 34, legend - 19, 11, '#ffb2a6', 'left', split - 44);
    text(c, tr('cRotation'), 20, legend, 11);
  }

  /** Severný pól: miesto, kde os vychádza z povrchu Zeme. */
  function poleDot(c, x, y) {
    circle(c, x, y, 5, '#0b1c30');
    circle(c, x, y, 3.5, AXIS);
  }

  /** Os otáčania (zelená) a pozorovateľ s rovnobežkou, po ktorej ho Zem za deň obnesie (červené).
      Schéma je pohľad kolmo na rovinu obehu; čo je na odvrátenej strane Zeme, je len naznačené. */
  function drawGlobe(c, s, cx, cy, er) {
    const { point, place, north } = s.view;
    const at = (p, k = 1) => [cx + er * k * p.x, cy - er * k * p.y];
    let previous = point(s.latitude, 0);
    for (let i = 1; i <= 48; i++) {
      const next = point(s.latitude, i / 48 * TAU), front = previous.z + next.z >= 0;
      line(c, ...at(previous), ...at(next), front ? '#ff8d8d' : '#ff8d8d55', front ? 1.5 : 1);
      previous = next;
    }
    line(c, cx, cy, ...at(north, -1.7), AXIS + '66', 2, [3, 3]);
    line(c, cx, cy, ...at(north, 1.7), '#0b1c30', 5.5); // tmavý obrys kvôli čitateľnosti na osvetlenej strane
    line(c, cx, cy, ...at(north, 1.7), AXIS, 2.5);
    const n = at(north, 1.7), length = Math.hypot(north.x, north.y) || 1;
    const nx = n[0] + 9 * north.x / length, ny = n[1] - 9 * north.y / length;
    circle(c, nx, ny, 7, '#0b1c30');
    text(c, 'N', nx, ny + 4, 11, AXIS, 'center');
    poleDot(c, ...at(north));
    const [x, y] = at(place);
    circle(c, x, y, 6.5, '#0b1c30');
    line(c, x, y, ...at(place, 1.6), place.z >= 0 ? '#ff8d8d' : '#ff8d8d88', 2);
    if (place.z >= 0) circle(c, x, y, 5, '#ff8d8d');
    else {
      circle(c, x, y, 5, '#ff8d8d');
      circle(c, x, y, 3, '#153c5a');
    }
    const [px, py] = at(north);
    if (Math.hypot(px - x, py - y) < 6) circle(c, px, py, 2.5, AXIS); // pozorovateľ na póle: zelený stred v červenom bode
  }

  /** Polrovina, ktorú má pozorovateľ nad obzorom; to isté, čo ukazuje mapa oblohy. */
  function drawVisibleSky(c, view, cx, cy, reach, area) {
    if (view.radius < 1e-6) return; // obzor splýva s rovinou schémy
    const a = -view.angle, ex = Math.cos(a - Math.PI / 2), ey = Math.sin(a - Math.PI / 2);
    c.save();
    c.beginPath();
    c.rect(...area);
    c.clip();
    const glow = c.createRadialGradient(cx, cy, 0, cx, cy, reach);
    glow.addColorStop(0, '#ff8d8d50');
    glow.addColorStop(0.7, '#ff8d8d26');
    glow.addColorStop(1, '#ff8d8d00');
    c.beginPath();
    c.arc(cx, cy, reach, a - Math.PI / 2, a + Math.PI / 2);
    c.closePath();
    c.fillStyle = glow;
    c.fill();
    const edge = reach * 0.8;
    line(c, cx - ex * edge, cy - ey * edge, cx + ex * edge, cy + ey * edge, '#ff9b9b88', 1, [5, 4]);
    // Svetové strany obzoru ako na mape; pri póloch, kde to smer neurčuje, sa nekreslia.
    if (Math.abs(state.latitude) < 89.5 && Math.abs(view.east) > 0.5) {
      const side = view.east > 0 ? 1 : -1, d = 63, off = 17;
      text(c, tr('cEastShort'), cx + ex * d * side + off * Math.cos(a), cy + ey * d * side + off * Math.sin(a) + 4, 11, '#ffb2a6', 'center');
      text(c, tr('cWestShort'), cx - ex * d * side + off * Math.cos(a), cy - ey * d * side + off * Math.sin(a) + 4, 11, '#ffb2a6', 'center');
    }
    c.restore();
  }

  /** Mapa oblohy pri pohľade nahor: sever hore, východ vľavo, západ vpravo. */
  function drawSkyMap(c, s, w, h, compact, sunView) {
    const split = w * 0.49, left = compact ? 16 : split + 24, top = compact ? 375 : 25;
    const width = compact ? w - 32 : w - left - 20, right = left + width;
    if (!compact) line(c, split, 20, split, h - 15, '#2b3d59');
    text(c, tr('cMap'), left, top, 11, '#7fe0d4');

    const x0 = left + width / 2, R = Math.min(width * 0.30, 128, (h - top - 230) / 2), y0 = top + 55 + R;
    const day = s.sun.y > 0.05, sky = c.createRadialGradient(x0, y0, 0, x0, y0, R);
    sky.addColorStop(0, day ? '#16476c' : '#0b142b');
    sky.addColorStop(1, day ? '#709da7' : '#293c59');
    circle(c, x0, y0, R, sky);
    if (s.sun.y < 0) {
      for (let i = 0; i < 40; i++) {
        const a = i * 2.39996, r = R * Math.sqrt((i + 0.5) / 40) * 0.96;
        circle(c, x0 + r * Math.cos(a), y0 + r * Math.sin(a), i % 3 ? 0.7 : 1.2, '#c9dbef');
      }
    }
    for (const altitude of [0, 30, 60]) {
      const r = R * (1 - altitude / 90);
      c.beginPath();
      c.arc(x0, y0, r, 0, TAU);
      c.strokeStyle = altitude ? '#91a7c555' : '#8aa9a8';
      c.lineWidth = altitude ? 1 : 2;
      c.stroke();
      text(c, altitude + '°', x0 + 5, y0 - r + 13, 10, '#c2d7ed');
    }
    line(c, x0 - R, y0, x0 + R, y0, '#91a7c544', 1, [3, 5]);
    line(c, x0, y0 - R, x0, y0 + R, '#91a7c544', 1, [3, 5]);
    circle(c, x0, y0, 2, '#7fe0d4');
    text(c, '90° · ' + tr('cZenith'), x0 + 5, y0 - 6, 10, '#7fe0d4');

    const label = '#cfe6f7', size = compact ? 12 : 11;
    text(c, tr('cNorth') + ' +90°', x0, y0 - R - 19, 12, label, 'center');
    text(c, tr('cSouth') + ' −90°', x0, y0 + R + 24, 12, label, 'center');
    text(c, tr(compact ? 'cEastShort' : 'cEast'), left, y0 - 7, size, label);
    text(c, '0°', left, y0 + 12, 11, label);
    text(c, tr(compact ? 'cWestShort' : 'cWest'), right, y0 - 7, size, label, 'right');
    text(c, '±180°', right, y0 + 12, 11, label, 'right');

    const position = ({ altitude, azimuth }) => {
      const r = R * (1 - altitude / (Math.PI / 2));
      return [x0 - r * Math.sin(azimuth), y0 - r * Math.cos(azimuth)];
    };
    c.save();
    c.beginPath();
    c.arc(x0, y0, R, 0, TAU);
    c.clip();
    for (const [key, color] of [['sun', '#ffd67588'], ['moon', '#d8e2fc88']]) {
      let prev = null;
      for (const point of s.paths[key]) {
        const next = point.altitude < -1e-9 ? null : position(point);
        if (prev && next && Math.hypot(next[0] - prev[0], next[1] - prev[1]) < R * 0.6) line(c, ...prev, ...next, color, 1, [3, 4]);
        prev = next;
      }
    }
    // Horná strana disku smeruje na mape k zenitu, teda do stredu kruhu.
    const sunUp = s.sun.altitude >= -1e-9, moonUp = s.moon.altitude >= -1e-9, r0 = 8;
    const drawMoon = (x, y) => moon(c, x, y, r0, s.diskPhase, s.moon.rotation + Math.PI - s.moon.azimuth);
    if (sunUp && sunView.solar.kind) {
      // Zatmenie: kotúče sú zväčšené, vzdialenosť medzi nimi preto v rovnakej mierke ako ich veľkosť
      const [x, y] = position(s.sun), [X, Y] = position(s.moon), d = Math.hypot(X - x, Y - y) || 1, gap = sunView.solar.gap * r0;
      circle(c, x, y, 28, '#0a1424'); // lupa oddeľuje detail od mapy
      sun(c, x, y, r0);
      drawMoon(x + (X - x) / d * gap, y + (Y - y) / d * gap);
      ring(c, x, y, 28, '#ffc46b', [], 2);
    } else {
      // Mimo zatmenia Mesiac Slnko nezakrýva, aj keď sa zväčšené kotúče prekrývajú
      if (moonUp) drawMoon(...position(s.moon));
      if (sunUp) sun(c, ...position(s.sun), r0);
    }
    c.restore();

    if (sunUp && sunView.solar.kind) text(c, tr('cDetail'), x0, y0 + R + 43, 11, '#ffc46b', 'center', width);

    const bottom = y0 + R, diskX = left + width * 0.76, diskY = bottom + 94;
    moon(c, diskX, diskY, compact ? 27 : 32, s.diskPhase, s.moon.rotation);
    line(c, diskX - 37, diskY + 40, diskX + 37, diskY + 40, '#8aa9a8');
    const textWidth = diskX - 42 - left;
    text(c, tr('cMoonHorizon'), left, bottom + 65, 12, undefined, 'left', textWidth);
    text(c, tr('cLocalZenith'), left, bottom + 87, 11, '#7fe0d4', 'left', textWidth);
    text(c, s.moon.zenith ? tr('cAtZenith') : `${tr('cAltitude')} ${number(s.moon.altitude / RAD, 1)}°`, left, bottom + 113, 11, undefined, 'left', textWidth);
    text(c, tr('cAngles'), left, bottom + 151, 10, undefined, 'left', width);
    text(c, tr('cCircles'), left, bottom + 170, 10, undefined, 'left', width);
  }

  // ---- Ďalekohľad --------------------------------------------------------

  let view = 'sun', zoom = 2.5;
  const photos = {};
  for (const name of ['sun', 'moon']) {
    photos[name] = new Image();
    photos[name].onload = () => { if (state) render(); };
    photos[name].src = `img/${name}.jpg`;
  }

  /** Snímka kotúča orezaná na kruh; kým sa nenačíta, jednofarebný kruh. */
  function disc(c, name, x, y, r, angle, color) {
    circle(c, x, y, r, color);
    if (!photos[name].complete || !photos[name].naturalWidth) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    c.translate(x, y);
    c.rotate(angle);
    c.drawImage(photos[name], -r, -r, 2 * r, 2 * r);
    c.restore();
  }

  function drawTelescope(v) {
    const target = setup('#telescope');
    if (!target) return;
    const [c, w, h] = target, R = Math.min(w, h) / 2 - 3, x0 = w / 2, y0 = h / 2;
    const scale = R / (1.5 / zoom * RAD); // zorné pole 3° pri priblížení 1×
    const at = (p) => [x0 + p.x * scale, y0 - p.y * scale];
    c.save();
    c.beginPath();
    c.arc(x0, y0, R, 0, TAU);
    c.clip();
    c.fillStyle = '#05070d';
    c.fillRect(0, 0, w, h);

    if (v.sun) {
      const [x, y] = at(v.sun), r = v.sun.r * scale, total = v.solar.kind === 'T';
      const glow = c.createRadialGradient(x, y, r * 0.95, x, y, r * (total ? 2.6 : 1.25));
      glow.addColorStop(0, total ? '#f4f7ffdd' : '#ffb84a55');
      if (total) glow.addColorStop(0.25, '#cfdcff55');
      glow.addColorStop(1, total ? '#cfdcff00' : '#ffb84a00');
      circle(c, x, y, r * 2.6, glow);
      disc(c, 'sun', x, y, r, v.sun.angle, '#ffc75a');
      const limb = c.createRadialGradient(x, y, 0, x, y, r); // stmavnutie Slnka k okraju
      limb.addColorStop(0, '#00000000');
      limb.addColorStop(0.7, '#5a1c0022');
      limb.addColorStop(1, '#5a1c0099');
      circle(c, x, y, r, limb);
    }

    if (v.moon) {
      const [x, y] = at(v.moon), r = v.moon.r * scale;
      disc(c, 'moon', x, y, r, v.moon.angle, '#b5b3ad');
      c.save();
      c.beginPath();
      c.arc(x, y, r + 0.5, 0, TAU);
      c.clip();
      // Nočná strana: vrstvy s mierne posunutou hranicou svetla dávajú mäkký prechod
      c.save();
      c.translate(x, y);
      c.rotate(v.moon.light - Math.PI / 2); // os x smeruje k Slnku
      c.fillStyle = 'rgba(4, 6, 12, 0.42)';
      for (let k = -3; k <= 3; k++) {
        const lit = Math.max(-1, Math.min(1, v.moon.facing + (Math.abs(v.moon.facing) < 0.999 ? k * 0.02 : 0)));
        c.beginPath();
        c.arc(0, 0, r + 1, Math.PI / 2, Math.PI * 1.5);
        c.ellipse(0, 0, Math.abs(lit) * (r + 1), r + 1, 0, -Math.PI / 2, Math.PI / 2, lit > 0);
        c.fill();
      }
      c.restore();
      if (v.shadow) { // tieň Zeme na povrchu Mesiaca
        const [sx, sy] = at(v.shadow), P = v.shadow.penumbra * scale, edge = v.shadow.umbra / v.shadow.penumbra;
        const shade = c.createRadialGradient(sx, sy, 0, sx, sy, P);
        shade.addColorStop(0, '#6b2413');
        shade.addColorStop(edge * 0.75, '#9a3d20');
        shade.addColorStop(edge * 0.97, '#a8583a');
        shade.addColorStop(Math.min(0.99, edge * 1.03), '#8f8a88');
        shade.addColorStop(1, '#ffffff');
        c.globalCompositeOperation = 'multiply';
        circle(c, sx, sy, P, shade);
      }
      c.restore();
      // Mesiac pri Slnku je v skutočnosti neviditeľný, obrys ukazuje, kde je
      if (v.moon.facing < -0.99 && !'TA'.includes(v.solar.kind || '-')) ring(c, x, y, r, '#8fa3c477', [3, 4]);
    }

    if (v.shadow && view === 'moon') {
      const [x, y] = at(v.shadow);
      for (const [key, color] of [['umbra', '#e08a6b'], ['penumbra', '#8f9bb0']]) {
        const r = v.shadow[key] * scale;
        ring(c, x, y, r, color + '99', [4, 5]);
        const label = tr(key === 'umbra' ? 'tUmbra' : 'tPenumbra');
        if (y - r > y0 - R * 0.85) text(c, label, x, y - r + 13, 10, color, 'center');
        else if (y + r < y0 + R * 0.85) text(c, label, x, y + r - 6, 10, color, 'center');
      }
    }

    // Zem pod obzorom: polrovina kolmá na smer k zenitu
    const { altitude, x: hx, y: hy } = v.horizon, slope = Math.hypot(hx, hy);
    if (slope > 0.05 && Math.abs(altitude) < 0.2) {
      c.save();
      c.translate(x0, y0);
      c.rotate(Math.atan2(hx, hy));
      const y = altitude / slope * scale;
      c.fillStyle = '#26332ccc';
      c.fillRect(-2 * R, y, 4 * R, Math.max(0, 4 * R - y));
      line(c, -2 * R, y, 2 * R, y, '#8aa9a8');
      c.restore();
    }
    c.restore();
    ring(c, x0, y0, R + 1, '#3b5070', [], 2);
    text(c, 'N', x0, y0 - R + 13, 10, '#91a7c5', 'center');
  }

  function ring(c, x, y, r, color, dash = [], width = 1) {
    c.beginPath();
    c.setLineDash(dash);
    c.arc(x, y, r, 0, TAU);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    c.setLineDash([]);
  }

  function renderTelescope(s, v) {
    drawTelescope(v);
    $$('[data-target]').forEach((b) => b.classList.toggle('active', b.dataset.target === view));
    setText('#field', tr('field', { value: number(3 / zoom, 1) }));
    const percent = (value) => number(value > 0.999 && value < 1 ? 99.9 : value * 100, value < 1 && value > 0 ? 1 : 0);
    const { solar, lunar } = v;
    let detail;
    if (view === 'sun') {
      setText('#telescope-status', tr('viewSun' + solar.kind));
      detail = solar.kind ? tr('sunCovered', { percent: percent(solar.covered) }) : tr('sunClear', { value: number(solar.gap * v.radius / RAD, 1) });
    } else {
      setText('#telescope-status', tr('viewMoon' + lunar.kind));
      detail = lunar.kind === 'N' ? tr('moonPenumbra') : lunar.kind ? tr('moonCovered', { percent: percent(lunar.covered) })
        : tr('moonClear', { percent: number(s.illumination * 100, 1) });
    }
    setText('#telescope-detail', detail + (v.horizon.altitude < -v.radius ? ' ' + tr('belowHorizon') : ''));
  }

  function drawTimeline(s) {
    const target = setup('#timeline');
    if (!target) return;
    const [c, w, h] = target, x0 = 44, x1 = w - 20, mid = 52, amp = 28;
    const x = (hour) => x0 + (x1 - x0) * hour / 24;
    for (let hour = 0; hour <= 24; hour += 3) {
      line(c, x(hour), 20, x(hour), h - 20, '#2b3b55');
      text(c, String(hour).padStart(2, '0') + ':00', x(hour), h - 3, 10, '#91a7c5', 'center');
    }
    line(c, x0, mid, x1, mid, '#9bb2ca');
    for (const [key, color] of [['sun', '#ffd675'], ['moon', '#d8e2fc']]) {
      c.beginPath();
      s.timeline.forEach((v) => c.lineTo(x(v.hour), mid - v[key] / (Math.PI / 2) * amp));
      c.strokeStyle = color;
      c.lineWidth = 2.5;
      c.stroke();
    }
    line(c, x(s.local.hour), 15, x(s.local.hour), h - 20, '#79e1d5', 2);
    text(c, tr('sun'), x0, 14, 11, '#ffd675');
    text(c, tr('moon'), x0 + 60, 14, 11, '#d8e2fc');
    text(c, tr('cHorizon'), 0, mid - 5, 10);
  }

  function drawSeasons(s) {
    const target = setup('#seasons');
    if (!target) return;
    const [c, w] = target, half = w / 2, eps = s.tilt * RAD;

    // Obeh Zeme pri šikmom pohľade zo severu: december vľavo, jún vpravo, aby bolo vidno sklon osi (sever stále doľava)
    const x = half / 2, y = 105, rx = Math.min(half * 0.35, 100), ry = 48, lambda = s.sunLongitude + 1.5 * Math.PI;
    text(c, tr('cOrbit'), 6, 18, 10, '#7fe0d4');
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.strokeStyle = '#4f6588';
    c.setLineDash([3, 4]);
    c.stroke();
    c.setLineDash([]);
    sun(c, x, y, 12);
    const lean = -Math.sin(eps), rise = -Math.cos(eps);
    const axis = (px, py, length, color, width) => line(c, px - lean * length, py - rise * length, px + lean * length, py + rise * length, color, width);
    for (const [a, key] of [[Math.PI, 'cDec'], [Math.PI / 2, 'cMar'], [0, 'cJun'], [-Math.PI / 2, 'cSep']]) {
      const px = x + rx * Math.cos(a), py = y + ry * Math.sin(a);
      circle(c, px, py, 6, '#2f4a68');
      axis(px, py, 12, AXIS + '77', 1.5);
      text(c, tr(key), px, py + 29, 9, '#91a7c5', 'center');
    }
    const ex = x + rx * Math.cos(lambda), ey = y - ry * Math.sin(lambda);
    circle(c, ex, ey, 9, '#55b5cf');
    axis(ex, ey, 19, AXIS, 2.5);
    text(c, 'N', ex + lean * 26, ey + rise * 26 + 4, 10, AXIS, 'center');
    text(c, tr('cFixedAxis'), x, 198, 10, '#b6c9de', 'center');

    // Priemet osi do rezu, v ktorom leží Slnko
    const cx = half + half * 0.31, cy = 105, r = Math.min(half * 0.19, 38), sx = half + half * 0.85;
    text(c, tr('cAxisSun'), half + 6, 18, 10, '#7fe0d4');
    sun(c, sx, cy, 15);
    for (const dy of [-25, 0, 25]) line(c, sx - 18, cy + dy, cx - r - 4, cy + dy, '#ffd67533');
    litBall(c, cx, cy, r, '#163a55', '#53adce');
    line(c, cx, cy - r - 17, cx, cy + r + 17, '#6f86a355', 1, [3, 4]);
    const dx = Math.sin(eps) * Math.sin(s.sunLongitude), dy = -Math.cos(eps), k = (r + 16) / Math.hypot(dx, dy);
    line(c, cx - dx * k, cy - dy * k, cx + dx * k, cy + dy * k, AXIS, 2);
    text(c, 'N', cx + dx * k + 5, cy + dy * k, 10, AXIS);
    text(c, 'S', cx - dx * k - 7, cy - dy * k + 7, 10, AXIS);
    line(c, cx - dy * r, cy + dx * r, cx + dy * r, cy - dx * r, '#c2deea', 1, [3, 3]);
    poleDot(c, cx + dx * r, cy + dy * r);
    text(c, `${tr('cTilt')} ${number(s.tilt, 2)}°`, half * 1.5, 178, 11, '#d8e8f8', 'center');
    text(c, tr('cProjection'), half * 1.5, 198, 9, '#91a7c5', 'center', half - 8);
  }

  function drawMeridian(s) {
    const target = setup('#meridian');
    if (!target) return;
    const [c, w] = target, cx = w * 0.46, cy = 62, r = Math.min(w * 0.35, 39), phi = s.latitude * RAD;
    circle(c, cx, cy, r, '#225c7c');
    c.beginPath();
    c.ellipse(cx, cy, r * 0.34, r, 0, 0, TAU);
    c.strokeStyle = '#6898ad';
    c.stroke();
    line(c, cx - r, cy, cx + r, cy, '#b7d8df', 1, [3, 3]);
    line(c, cx, cy - r - 7, cx, cy + r + 7, AXIS, 1.5);
    text(c, 'N · 90°', cx, 12, 9, '#cfe5ef', 'center');
    text(c, 'S · 90°', cx, 121, 9, '#cfe5ef', 'center');
    text(c, '0°', cx - r - 2, cy - 5, 8, '#cfe5ef', 'right');
    const x = cx + r * Math.cos(phi), y = cy - r * Math.sin(phi);
    line(c, cx, cy, x, y, '#ff9b9b', 1.5);
    circle(c, x, y, 4, '#ff9b9b');
  }

  // ---- Zatmenia ----------------------------------------------------------

  const eclipses = window.Eclipses.around(now()); // minulé a budúce vzhľadom na dnešok, nie na čas simulácie
  let eclipse = null;

  const eclipseName = (e) => tr('eclipse' + e.body, { kind: tr('kind' + e.kind) });
  const eclipsePlace = (e) => e.place[document.documentElement.lang] || e.place.en;

  function fillEclipses() {
    const select = $('#eclipse');
    select.replaceChildren(new Option(tr('eclipsePick'), ''));
    for (const key of ['past', 'future']) {
      const group = document.createElement('optgroup');
      group.label = tr(key === 'past' ? 'eclipsePast' : 'eclipseFuture');
      for (const e of eclipses[key]) {
        const { date } = localParts(e.t);
        group.append(new Option(`${e.body === 'S' ? '☀️' : '🌕'} ${window.I18n.date(date)} – ${eclipseName(e)}, ${eclipsePlace(e)}`, e.t));
      }
      select.append(group);
    }
  }

  function eclipseText(e) {
    const { time: at, zone } = localParts(e.t), low = e.body === 'S' && e.kind === 'P';
    const digits = e.body === 'M' || low ? 0 : 2; // presnosť zdroja
    const duration = e.duration < 600 ? `${Math.floor(e.duration / 60)} min ${e.duration % 60} s` : `${Math.round(e.duration / 60)} min`;
    return tr('eclipseInfo', {
      when: `${at.slice(0, 5)} ${zone}`,
      place: eclipsePlace(e),
      coords: `${tr(e.latitude < 0 ? 'coordS' : 'coordN', { value: number(Math.abs(e.latitude), digits) })}, ${tr(e.longitude < 0 ? 'coordW' : 'coordE', { value: number(Math.abs(e.longitude), digits) })}`,
    }) + (e.duration ? tr('eclipseDuration' + (e.body === 'M' ? 'M' : e.kind === 'A' ? 'A' : 'T'), { time: duration }) : '')
      + tr(low ? 'eclipseNoteLow' : 'eclipseNote' + (e.kind === 'N' ? 'N' : e.body));
  }

  /** Výber platí, kým sa čas nevzdiali o viac než pol dňa a nezmení sa miesto či sklon osi. */
  function renderEclipse() {
    if (eclipse && (Math.abs(time - eclipse.t) > 0.5 || latitude !== eclipse.latitude || longitude !== eclipse.longitude || tilt !== null)) eclipse = null;
    const value = eclipse ? String(eclipse.t) : '';
    if ($('#eclipse').value !== value) $('#eclipse').value = value;
    setText('#eclipse-info', eclipse ? eclipseText(eclipse) : tr('eclipseHint'));
  }

  // ---- Texty a hodnoty ---------------------------------------------------

  function setValue(selector, value) {
    if (document.activeElement !== $(selector)) $(selector).value = value;
  }

  /** Text prepíše len pri zmene: ak sa vymení počas stlačenia myši, Safari kliknutie na tlačidlo zahodí. */
  function setText(selector, value) {
    if ($(selector).textContent !== value) $(selector).textContent = value;
  }

  function render() {
    const s = state;
    setText('#play', tr(playing ? 'pause' : 'play'));
    $('#play').classList.toggle('active', playing);
    setText('#error', errorKey && tr(errorKey));
    if (!s) return;

    const list = (hours) => hours.map(clock).join(', ');
    const position = (body, y) => tr(body + (Math.abs(y) < 0.002 ? 'On' : y > 0 ? 'Above' : 'Below'));
    setText('#clock', `${window.I18n.date(s.local.date)} · ${s.local.time.slice(0, 5)} ${s.local.zone}`);
    setValue('#hour', s.local.hour);
    setValue('#date', s.local.date);
    setValue('#time', s.local.time.slice(0, 5));
    setValue('#age', s.phase / TAU * MONTH);

    setText('#phase', tr(s.phaseKey));
    renderEclipse();
    setText('#lit', tr('lit', { percent: number(s.illumination * 100, 1), age: number(s.age, 1) }));
    setText('#sunevents', s.solarStatus ? tr(s.solarStatus)
      : `${s.sunrise.length ? list(s.sunrise) + ' ↗' : tr('noSunrise')} · ${s.sunset.length ? list(s.sunset) + ' ↘' : tr('noSunset')}`);
    setText('#sunstatus', position('sun', s.sun.y));
    setText('#moonstatus', position('moon', s.moon.y));
    setText('#rise', list(s.moonrise) || tr('noEvent'));
    setText('#set', list(s.moonset) || tr('noEvent'));

    if (tilt === null) $('#tilt').value = s.tilt;
    $('#realtilt').classList.toggle('active', tilt === null);
    setText('#tiltlabel', `${number(s.tilt, 2)}° · ${tr(tilt === null ? 'tiltReal' : 'tiltExperiment')}`);
    setText('#seasoninfo', tr('seasonInfo', {
      season: tr(s.season), hemisphere: tr(s.latitude < 0 ? 'seasonSouth' : 'seasonNorth'),
      sun: number(s.sun.dec / RAD, 1), moon: number(s.moon.dec / RAD, 1),
    }));

    const side = s.latitude > 0 ? 'North' : s.latitude < 0 ? 'South' : 'Equator';
    setText('#latlabel', `${number(Math.abs(s.latitude), 2)}° ${tr('lat' + side)}`);
    setText('#hemisphere', tr('hemi' + side));
    $$('[data-lon]').forEach((b) => b.classList.toggle('active',
      Math.abs(s.latitude - b.dataset.lat) < 1e-6 && Math.abs(s.longitude - b.dataset.lon) < 1e-6));

    const near = window.Eclipses.near(time), look = (name) => telescope(time, latitude, longitude, tilt, name, near);
    const sunView = look('sun');
    drawScene(s, sunView);
    renderTelescope(s, view === 'sun' ? sunView : look('moon'));
    drawTimeline(s);
    drawSeasons(s);
    drawMeridian(s);
  }

  // ---- Beh simulácie -----------------------------------------------------

  /** Prepočíta a vykreslí stav; compute vráti nový čas. Pri chybe ostane doterajší stav. */
  function advance(compute) {
    try {
      const next = compute();
      state = model(next, latitude, longitude, tilt);
      time = next;
      errorKey = '';
    } catch (error) {
      if (!error.key) throw error;
      errorKey = error.key;
      playing = false;
    }
    render();
  }

  /** { local } nastaví miestny čas, { phase } najbližšiu fázu, bez parametra sa len prepočíta stav. */
  function change({ local, phase } = {}) {
    advance(() => (local ? parseLocal(local) : phase !== undefined ? seekPhase(time, phase) : time));
  }

  function tick(now) {
    const elapsed = Math.max(0, Math.min((now - last) / 1000, 0.3));
    last = now;
    if (playing) advance(() => time + elapsed * Number($('#speed').value));
    requestAnimationFrame(tick);
  }

  // ---- Ovládanie ---------------------------------------------------------

  const setDateTime = (date, clockTime) => change({ local: `${date}T${clockTime}` });

  $('#play').onclick = () => { playing = !playing; render(); };
  $('#reset').onclick = () => { tilt = null; advance(now); };
  $('#date').onchange = (e) => { if (e.target.value) setDateTime(e.target.value, state.local.time); };
  $('#time').onchange = (e) => { if (e.target.value) setDateTime(state.local.date, e.target.value); };
  $('#hour').oninput = (e) => setDateTime(state.local.date, clock(Math.min(23.9833, Number(e.target.value))));
  $('#age').oninput = (e) => advance(() => seekPhaseDay(time, Number(e.target.value) / MONTH)); // čas dňa ostáva
  $$('[data-phase]').forEach((b) => { b.onclick = () => change({ phase: Number(b.dataset.phase) }); });

  function shiftDay(delta) {
    const date = new Date(state.local.date + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + delta);
    setDateTime(date.toISOString().slice(0, 10), state.local.time);
  }
  $('#prevday').onclick = () => shiftDay(-1);
  $('#nextday').onclick = () => shiftDay(1);

  $('#tilt').oninput = (e) => { tilt = Number(e.target.value); change(); };
  $('#realtilt').onclick = () => { tilt = null; change(); };
  $$('[data-season]').forEach((b) => {
    b.onclick = () => setDateTime(`${state.local.date.slice(0, 4)}-${b.dataset.season}`, state.local.time);
  });

  function setLatitude(value) {
    if (Number.isFinite(value)) latitude = Math.max(-90, Math.min(90, value));
    $('#latitude').value = $('#latnum').value = latitude;
    change();
  }
  function setLongitude(value) {
    if (Number.isFinite(value)) longitude = Math.max(-180, Math.min(180, value));
    $('#longitude').value = longitude;
    change();
  }
  const entered = (input) => (input.value === '' ? NaN : Number(input.value));
  $('#latitude').oninput = (e) => setLatitude(Number(e.target.value));
  $('#latnum').onchange = (e) => setLatitude(entered(e.target));
  $('#longitude').onchange = (e) => setLongitude(entered(e.target));
  $$('[data-lat]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.lon) setLongitude(Number(b.dataset.lon));
      setLatitude(Number(b.dataset.lat));
    };
  });

  function setView(name, nextZoom = zoom) {
    view = name;
    zoom = nextZoom;
    $('#zoom').value = zoom;
  }
  $$('[data-target]').forEach((b) => { b.onclick = () => { setView(b.dataset.target); render(); }; });
  $('#zoom').oninput = (e) => { zoom = Number(e.target.value); render(); };

  let pointed = false; // výber myšou alebo dotykom pustí fokus, aby hneď fungoval medzerník
  $('#eclipse').onpointerdown = () => { pointed = true; };
  $('#eclipse').onkeydown = () => { pointed = false; };
  $('#eclipse').onchange = (e) => {
    if (pointed) e.target.blur();
    const chosen = [...eclipses.past, ...eclipses.future].find((item) => String(item.t) === e.target.value);
    if (!chosen) return;
    eclipse = chosen;
    playing = false;
    tilt = null;
    ({ latitude, longitude } = chosen);
    $('#latitude').value = $('#latnum').value = latitude;
    $('#longitude').value = longitude;
    $('#speed').value = $('#speed').options[0].value; // hodina za 30 s, aby bolo vidno priebeh
    setView(chosen.body === 'S' ? 'sun' : 'moon', chosen.body === 'S' ? 2.5 : 1.4);
    advance(() => chosen.t);
  };

  function showPanel(sky) {
    document.body.classList.toggle('show-sky', sky);
    $('#show-sky').classList.toggle('active', sky);
    $('#show-controls').classList.toggle('active', !sky);
    render();
  }
  $('#show-controls').onclick = () => showPanel(false);
  $('#show-sky').onclick = () => showPanel(true);

  $$('[data-lang]').forEach((b) => {
    b.onclick = () => { window.I18n.setLang(b.dataset.lang); fillEclipses(); render(); };
  });

  window.addEventListener('resize', render);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || !(e.target === document.body || e.target.type === 'range')) return;
    e.preventDefault();
    $('#play').click();
  });
  // Po kliknutí myšou tlačidlo pustí fokus, aby medzerník spúšťal animáciu a nestlačil ho znova (ovládanie klávesnicou ostáva).
  document.addEventListener('click', (e) => {
    const button = e.detail > 0 && e.target.closest('button');
    if (button) button.blur();
  });

  window.I18n.apply();
  fillEclipses();
  change();
  requestAnimationFrame(tick);
})();
