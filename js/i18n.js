/* Texty rozhrania. Predvolená je angličtina; voľba sa pamätá, ?lang=sk alebo ?lang=en má prednosť. */
(function () {
  'use strict';

  const TEXTS = {
    en: {
      title: 'Sun, Earth and Moon', tag: 'MOTION • LIGHT • TIME',
      description: 'Interactive simulation of the Sun, Earth and Moon: Moon phases, seasons, and the local sky for any date and place.',
      question: 'Why does a full Moon rise in the evening while a new Moon stays near the Sun?',
      language: 'Language', viewTabs: 'Panels', showControls: 'Controls', showSky: 'Sky and data',
      leftColumn: 'Controls, Earth’s axis and location', rightColumn: 'Sky, data and timeline',
      date: 'Date', time: 'Time', prevDay: '−1 day', nextDay: '+1 day', play: '▶ Play', pause: '❚❚ Pause', reset: 'Reset',
      speed: 'Speed', speed0: 'Hour in 30 s', speed1: 'Day in 2 min', speed2: 'Day in 30 s', speed3: 'Day in 10 s', speed4: 'Month in 30 s', speed5: 'Year in 30 s',
      new: 'New Moon', waxingCrescent: 'Waxing crescent', firstQuarter: 'First quarter', waxingGibbous: 'Waxing gibbous',
      full: 'Full Moon', waningGibbous: 'Waning gibbous', lastQuarter: 'Last quarter', waningCrescent: 'Waning crescent',
      hour: 'Time of day', phaseToDate: 'Phase → date', phaseLabel: 'Moon phase, moves the date',
      telescope: '03 / TELESCOPE', telescopeSun: '☀️ Sun', telescopeMoon: '🌕 Moon', zoom: 'Zoom', field: 'Field of view {value}°',
      telescopeLabel: 'Telescope view of the Sun or the Moon at true scale',
      telescopeNote: 'Sizes and distances are to scale. North is up, east is left. Never look at the real Sun without a proper filter!',
      viewSun: 'The Sun', viewMoon: 'The Moon', viewSunT: 'Total solar eclipse', viewSunA: 'Annular solar eclipse', viewSunP: 'Partial solar eclipse',
      viewMoonT: 'Total lunar eclipse', viewMoonP: 'Partial lunar eclipse', viewMoonN: 'Penumbral lunar eclipse',
      sunCovered: '{percent} % of the Sun’s disc is covered.', sunClear: 'No eclipse now. The Moon is {value}° away.',
      moonCovered: '{percent} % of the Moon’s disc is in the Earth’s umbra.', moonPenumbra: 'The Moon is only in the penumbra; the dimming is faint.', moonClear: 'No eclipse now. {percent} % of the disc is lit.',
      belowHorizon: 'Below the horizon here, so it cannot be seen now.', tUmbra: 'umbra', tPenumbra: 'penumbra', tHorizon: 'below horizon',
      eclipse: 'Eclipses', eclipsePick: '— choose an eclipse —', eclipsePast: 'Last 10', eclipseFuture: 'Next 10',
      eclipseHint: 'Choosing one sets the time of maximum and the best place to see it.',
      eclipseS: '{kind} solar eclipse', eclipseM: '{kind} lunar eclipse', kindT: 'Total', kindA: 'Annular', kindH: 'Hybrid', kindP: 'Partial', kindN: 'Penumbral',
      eclipseInfo: 'Maximum {when} · {place} ({coords}).',
      eclipseDurationT: ' Totality here lasts {time}.', eclipseDurationA: ' The ring here lasts {time}.', eclipseDurationM: ' Totality lasts {time}.',
      eclipseNoteS: ' This is the point of greatest eclipse.', eclipseNoteLow: ' Greatest here, with the Sun right on the horizon.',
      eclipseNoteM: ' The Moon is overhead here; the eclipse is visible wherever the Moon is up.', eclipseNoteN: ' Only a faint shading, hard to notice.',
      coordN: '{value}° N', coordS: '{value}° S', coordE: '{value}° E', coordW: '{value}° W',
      dateNote: 'The slider changes only the day; the phase buttons also set the time. Time zone: Europe/Bratislava (CET/CEST).',
      tilt: 'Axial tilt', realTilt: 'Real tilt', tiltReal: 'real', tiltExperiment: 'experiment',
      march: 'March', june: 'June', september: 'September', december: 'December',
      latitude: 'Latitude', exact: 'Exact', exactLatitude: 'Exact latitude in degrees', longitude: 'Longitude', eastPositive: '(+ east)',
      latNorth: 'north', latSouth: 'south', latEquator: '· equator',
      hemiNorth: 'Northern Hemisphere', hemiSouth: 'Southern Hemisphere', hemiEquator: 'Boundary between the two hemispheres',
      equator: 'Equator', northPole: 'North Pole', southPole: 'South Pole', mirrorLatitude: '48.15° S',
      locationNote: '+ north · − south. The phase is the same everywhere, but its tilt relative to the local horizon changes. The date sets both the phase and the season. The direction of Earth’s axis in space barely changes during the year.',
      moonPhase: 'Moon phase', sun: 'Sun', moon: 'Moon', moonrise: 'Moonrise ↗', moonset: 'Moonset ↘', onSelectedDay: 'On the selected calendar day',
      daySky: 'Sky during the current day', daySkyNote: '· curve above the line = body above the horizon',
      about: 'About the model and times',
      aboutText: 'An approximate astronomical simulation for the years 1900–2100. The date, the Moon phase and Earth’s orbit are linked. The calculations include axial tilt, elliptical orbits, the inclination and main perturbations of the Moon’s orbit, and parallax for an observer on a spherical Earth. Rising and setting times mark when the geometric centre of the body crosses the horizon, without atmospheric refraction, so they differ from ordinary almanacs by a few minutes. Times are always in the Europe/Bratislava zone including daylight saving time, even when you change the coordinates. You can change the tilt as a classroom experiment; “Real tilt” restores the value for the date. The sky map shows the view looking up, so with north at the top, east is on the left. The pink half of diagram 01 is the part of the orbital plane that the observer has above the horizon; its edge passes through Earth’s centre because, at true scale, Earth is tiny compared with these distances. Diagram 01 looks straight down on the orbital plane, so Earth’s green axis leans away from the viewer’s line of sight and the North Pole (green dot) is off centre. The red dot is the observer, the red loop is the path Earth’s rotation carries them along during a day, and the short red line points to their zenith. A hollow dot means the observer is on the far side of the globe. The eclipse list covers 2023–2040; times and places are Eclipse Predictions by Fred Espenak, NASA’s GSFC. The telescope shows true sizes and the Earth’s shadow; near a listed eclipse the Moon’s position is refined to match NASA data. The brightness and colour of an eclipsed Moon are approximate. The Moon’s surface is from NASA’s LRO, the Sun is an SDO/HMI image of 24 December 2026, so its spots do not change with the date. Discs on the sky map are enlarged; during a solar eclipse a circle on the map shows a detailed view. Terrain on the horizon and libration are not shown. Sizes and distances are not to scale. The outline of a new Moon marks a Moon you could not see. The dates behind the season buttons are approximate, not the exact moments of the equinoxes and solstices.',
      source: 'Source code', more: 'More apps',
      spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter',
      seasonInfo: '{season} in the {hemisphere} · declination of the Sun {sun}°, the Moon {moon}°',
      seasonNorth: 'Northern Hemisphere', seasonSouth: 'Southern Hemisphere',
      polarDay: 'Polar day', polarNight: 'Polar night', noSunrise: 'no sunrise', noSunset: 'no sunset', noEvent: 'Not on this day',
      lit: '{percent}% lit · {age} days since new Moon',
      sunAbove: 'The Sun is above the horizon', sunBelow: 'The Sun is below the horizon', sunOn: 'The Sun is on the horizon',
      moonAbove: 'The Moon is above the horizon', moonBelow: 'The Moon is below the horizon', moonOn: 'The Moon is on the horizon',
      cSystem: '01 / SUN · EARTH · MOON', cSun: 'SUN', cEarth: 'EARTH', cMoon: 'MOON', cObserver: '● observer', cAxis: '━ Earth’s axis, ● North Pole', cVisible: 'sky above the horizon, as in map 02', cRotation: '↶ Earth’s rotation and the Moon’s orbit',
      cMap: '02 / SKY MAP', cZenith: 'zenith', cNorth: 'NORTH', cSouth: 'SOUTH', cEast: 'EAST', cWest: 'WEST', cEastShort: 'E', cWestShort: 'W',
      cMoonHorizon: 'Moon relative to horizon', cLocalZenith: '↑ local zenith', cAtZenith: 'At zenith: direction undefined', cAltitude: 'Altitude',
      cDetail: '⚠ Eclipse: detailed view in the circle, not to map scale',
      cAngles: 'Direction angles: from east, + to north, − to south.', cCircles: 'Circles: altitude above the horizon, 0° to 90°.',
      cHorizon: 'horizon', cOrbit: 'EARTH’S ORBIT', cMar: 'Mar', cJun: 'Jun', cSep: 'Sep', cDec: 'Dec', cFixedAxis: 'Fixed axis direction',
      cAxisSun: 'AXIS AND SUN', cTilt: 'Tilt', cProjection: 'Projected onto the plane with the Sun',
      sceneLabel: 'Sun, Earth and Moon system with the observer’s visible half of the sky, and a circular sky map as seen looking up: north +90° at the top, south −90° at the bottom, east 0° on the left, west 180° on the right. Circles show altitude above the horizon.',
      seasonsLabel: 'Earth’s orbit during the year and the tilt of its axis relative to the Sun', meridianLabel: 'Observer’s position on Earth’s meridian',
      timelineLabel: 'Altitude of the Sun and the Moon during the day',
      errorDate: 'Enter a valid date and time.', errorRange: 'Choose a date between 1900 and 2100.',
      errorGap: 'This local time does not exist because clocks move forward to daylight saving time.',
    },
    sk: {
      title: 'Slnko, Zem a Mesiac', tag: 'POHYB • SVETLO • ČAS',
      description: 'Interaktívna simulácia Slnka, Zeme a Mesiaca: fázy Mesiaca, ročné obdobia a miestna obloha pre ľubovoľný dátum a miesto.',
      question: 'Prečo spln vychádza večer a nov sprevádza Slnko?',
      language: 'Jazyk', viewTabs: 'Zobrazenie panelov', showControls: 'Ovládanie', showSky: 'Obloha a údaje',
      leftColumn: 'Ovládanie, zemská os a poloha', rightColumn: 'Obloha, údaje a časová os',
      date: 'Dátum', time: 'Čas', prevDay: '−1 deň', nextDay: '+1 deň', play: '▶ Spustiť', pause: '❚❚ Pozastaviť', reset: 'Obnoviť',
      speed: 'Rýchlosť', speed0: 'Hodina za 30 s', speed1: 'Deň za 2 min', speed2: 'Deň za 30 s', speed3: 'Deň za 10 s', speed4: 'Mesiac za 30 s', speed5: 'Rok za 30 s',
      new: 'Nov', waxingCrescent: 'Dorastajúci kosáčik', firstQuarter: 'Prvá štvrť', waxingGibbous: 'Dorastajúci Mesiac',
      full: 'Spln', waningGibbous: 'Ubúdajúci Mesiac', lastQuarter: 'Posledná štvrť', waningCrescent: 'Ubúdajúci kosáčik',
      hour: 'Čas dňa', phaseToDate: 'Fáza → dátum', phaseLabel: 'Fáza Mesiaca posúva dátum',
      telescope: '03 / ĎALEKOHĽAD', telescopeSun: '☀️ Slnko', telescopeMoon: '🌕 Mesiac', zoom: 'Priblíženie', field: 'Zorné pole {value}°',
      telescopeLabel: 'Pohľad ďalekohľadom na Slnko alebo Mesiac v skutočnej mierke',
      telescopeNote: 'Veľkosti a vzdialenosti sú v mierke. Sever je hore, východ vľavo. Na skutočné Slnko sa nikdy nepozeraj bez vhodného filtra!',
      viewSun: 'Slnko', viewMoon: 'Mesiac', viewSunT: 'Úplné zatmenie Slnka', viewSunA: 'Prstencové zatmenie Slnka', viewSunP: 'Čiastočné zatmenie Slnka',
      viewMoonT: 'Úplné zatmenie Mesiaca', viewMoonP: 'Čiastočné zatmenie Mesiaca', viewMoonN: 'Polotieňové zatmenie Mesiaca',
      sunCovered: 'Zakryté je {percent} % slnečného kotúča.', sunClear: 'Zatmenie práve nie je. Mesiac je vzdialený {value}°.',
      moonCovered: 'V plnom tieni Zeme je {percent} % mesačného kotúča.', moonPenumbra: 'Mesiac je iba v polotieni, stmavnutie je slabé.', moonClear: 'Zatmenie práve nie je. Osvetlené je {percent} % kotúča.',
      belowHorizon: 'Tu je pod obzorom, takže ho práve nevidno.', tUmbra: 'plný tieň', tPenumbra: 'polotieň', tHorizon: 'pod obzorom',
      eclipse: 'Zatmenia', eclipsePick: '— vyber zatmenie —', eclipsePast: 'Posledných 10', eclipseFuture: 'Najbližších 10',
      eclipseHint: 'Výber nastaví čas maxima a miesto, kde je zatmenie najlepšie vidieť.',
      eclipseS: '{kind} zatmenie Slnka', eclipseM: '{kind} zatmenie Mesiaca', kindT: 'Úplné', kindA: 'Prstencové', kindH: 'Hybridné', kindP: 'Čiastočné', kindN: 'Polotieňové',
      eclipseInfo: 'Maximum {when} · {place} ({coords}).',
      eclipseDurationT: ' Úplná fáza tu trvá {time}.', eclipseDurationA: ' Prstenec tu trvá {time}.', eclipseDurationM: ' Úplná fáza trvá {time}.',
      eclipseNoteS: ' Je to bod najväčšieho zatmenia.', eclipseNoteLow: ' Tu je najväčšie, Slnko je pritom priamo na obzore.',
      eclipseNoteM: ' Mesiac je tu v nadhlavníku; zatmenie vidno všade, kde je nad obzorom.', eclipseNoteN: ' Ide len o slabé stmavnutie, ťažko badateľné.',
      coordN: '{value}° s. š.', coordS: '{value}° j. š.', coordE: '{value}° v. d.', coordW: '{value}° z. d.',
      dateNote: 'Posuvník mení iba deň, tlačidlá fáz aj čas. Čas: Europe/Bratislava (CET/CEST).',
      tilt: 'Sklon zemskej osi', realTilt: 'Skutočný sklon', tiltReal: 'skutočný', tiltExperiment: 'experiment',
      march: 'Marec', june: 'Jún', september: 'September', december: 'December',
      latitude: 'Zemepisná šírka', exact: 'Presne', exactLatitude: 'Presná zemepisná šírka v stupňoch', longitude: 'Zemepisná dĺžka', eastPositive: '(+ východ)',
      latNorth: 'severnej šírky', latSouth: 'južnej šírky', latEquator: '· rovník',
      hemiNorth: 'Severná pologuľa', hemiSouth: 'Južná pologuľa', hemiEquator: 'Rozhranie severnej a južnej pologule',
      equator: 'Rovník', northPole: 'Sev. pól', southPole: 'Juž. pól', mirrorLatitude: '48,15° j. š.',
      locationNote: '+ sever · − juh. Fáza je rovnaká, mení sa jej natočenie voči miestnemu obzoru. Dátum určuje fázu aj ročné obdobie. Smer osi v priestore sa počas roka takmer nemení.',
      moonPhase: 'Fáza Mesiaca', sun: 'Slnko', moon: 'Mesiac', moonrise: 'Mesiac · východ ↗', moonset: 'Mesiac · západ ↘', onSelectedDay: 'V zvolenom kalendárnom dni',
      daySky: 'Obloha počas aktuálneho dňa', daySkyNote: '· krivka nad čiarou = teleso nad obzorom',
      about: 'O modeli a časoch',
      aboutText: 'Približná astronomická simulácia pre roky 1900–2100. Dátum, fáza Mesiaca a obeh Zeme sú prepojené. Výpočty zahŕňajú sklon osi, eliptické dráhy, sklon a hlavné perturbácie mesačnej dráhy aj paralaxu pre pozorovateľa na guľovej Zemi. Východy a západy označujú prechod geometrického stredu telesa cez obzor, bez atmosférickej refrakcie; od bežných kalendárov sa preto líšia o niekoľko minút. Časy sú vždy v pásme Europe/Bratislava vrátane letného času, aj pri zmene súradníc. Sklon možno meniť ako výučbový experiment; tlačidlo „Skutočný sklon“ obnoví hodnotu pre dátum. Mapa oblohy ukazuje pohľad nahor, preto je pri severe hore východ vľavo. Ružová polovica schémy 01 je časť roviny obehu, ktorú má pozorovateľ nad obzorom; jej okraj prechádza stredom Zeme, lebo v skutočnej mierke je Zem voči týmto vzdialenostiam nepatrná. Schéma 01 je pohľad kolmo na rovinu obehu, preto je zelená zemská os naklonená a severný pól (zelený bod) nie je v strede. Červený bod je pozorovateľ, červená slučka je dráha, po ktorej ho za deň obnesie rotácia Zeme, a krátka červená čiara smeruje k jeho zenitu. Prázdny krúžok znamená, že pozorovateľ je na odvrátenej strane glóbusu. Zoznam zatmení pokrýva roky 2023 – 2040; časy a miesta sú z predpovedí Freda Espenaka, NASA GSFC (Eclipse Predictions by Fred Espenak, NASA’s GSFC). Ďalekohľad ukazuje skutočné veľkosti aj tieň Zeme; v okolí zatmenia zo zoznamu je poloha Mesiaca spresnená podľa údajov NASA. Jas a farba zatmeného Mesiaca sú približné. Povrch Mesiaca je zo sondy NASA LRO, Slnko je snímka SDO/HMI z 24. decembra 2026, jeho škvrny sa preto s dátumom nemenia. Kotúče na mape oblohy sú zväčšené; počas zatmenia Slnka je na mape krúžok s detailným pohľadom. Reliéf obzoru a librácia sa nezobrazujú. Veľkosti a vzdialenosti nie sú v mierke. Obrys novu označuje neviditeľný Mesiac. Dátumy pri sezónnych tlačidlách sú približné, nejde o presné okamihy rovnodenností a slnovratov.',
      source: 'Zdrojový kód', more: 'Ďalšie aplikácie',
      spring: 'Jar', summer: 'Leto', autumn: 'Jeseň', winter: 'Zima',
      seasonInfo: '{season} na {hemisphere} · deklinácia Slnka {sun}°, Mesiaca {moon}°',
      seasonNorth: 'severnej pologuli', seasonSouth: 'južnej pologuli',
      polarDay: 'Polárny deň', polarNight: 'Polárna noc', noSunrise: 'bez východu', noSunset: 'bez západu', noEvent: 'V tento deň nenastane',
      lit: 'Osvetlené {percent} % · od novu {age} d',
      sunAbove: 'Slnko je nad obzorom', sunBelow: 'Slnko je pod obzorom', sunOn: 'Slnko je na obzore',
      moonAbove: 'Mesiac je nad obzorom', moonBelow: 'Mesiac je pod obzorom', moonOn: 'Mesiac je na obzore',
      cSystem: '01 / SLNKO · ZEM · MESIAC', cSun: 'SLNKO', cEarth: 'ZEM', cMoon: 'MESIAC', cObserver: '● pozorovateľ', cAxis: '━ os Zeme, ● severný pól', cVisible: 'obloha nad obzorom, ako na mape 02', cRotation: '↶ rotácia Zeme a obeh Mesiaca',
      cMap: '02 / MAPA OBLOHY', cZenith: 'zenit', cNorth: 'SEVER', cSouth: 'JUH', cEast: 'VÝCHOD', cWest: 'ZÁPAD', cEastShort: 'V', cWestShort: 'Z',
      cMoonHorizon: 'Mesiac voči obzoru', cLocalZenith: '↑ miestny zenit', cAtZenith: 'V zenite: smer neurčitý', cAltitude: 'Výška',
      cDetail: '⚠ Zatmenie: v krúžku je detailný pohľad, nie mierka mapy',
      cAngles: 'Smerové uhly: od východu, + na sever, − na juh.', cCircles: 'Kružnice: výška nad obzorom 0° až 90°.',
      cHorizon: 'obzor', cOrbit: 'OBEH ZEME', cMar: 'mar.', cJun: 'jún', cSep: 'sep.', cDec: 'dec.', cFixedAxis: 'Pevný smer osi',
      cAxisSun: 'OS VOČI SLNKU', cTilt: 'Sklon', cProjection: 'Priemet do rezu so Slnkom',
      sceneLabel: 'Sústava Slnko, Zem, Mesiac s vyznačenou viditeľnou polovicou oblohy a kruhová mapa oblohy pri pohľade nahor: sever +90° hore, juh −90° dole, východ 0° vľavo, západ 180° vpravo. Kružnice znázorňujú výšku nad obzorom.',
      seasonsLabel: 'Obeh Zeme počas roka a priemet sklonu zemskej osi vzhľadom na Slnko', meridianLabel: 'Poloha pozorovateľa na poludníku Zeme',
      timelineLabel: 'Výška Slnka a Mesiaca počas dňa',
      errorDate: 'Zadaj platný dátum a čas.', errorRange: 'Vyber dátum v rokoch 1900 až 2100.',
      errorGap: 'Tento miestny čas pri prechode na letný čas neexistuje.',
    },
  };

  const KEY = 'sun-earth-moon.lang';
  const valid = (lang) => (Object.prototype.hasOwnProperty.call(TEXTS, lang) ? lang : null);
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) { /* úložisko môže byť zakázané */ }
  let lang = valid(new URLSearchParams(location.search).get('lang')) || valid(stored) || 'en';
  const locale = () => (lang === 'sk' ? 'sk-SK' : 'en-GB');

  const t = (key, values = {}) => TEXTS[lang][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);

  function number(value, digits) {
    const text = value.toFixed(digits).replace('-', '−');
    return lang === 'sk' ? text.replace('.', ',') : text;
  }

  function date(iso) {
    return new Date(iso + 'T12:00:00Z').toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  function apply() {
    document.documentElement.lang = lang;
    document.title = t('title');
    document.querySelector('meta[name=description]').content = t('description');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
    document.querySelectorAll('[data-lang]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.lang === lang));
    document.getElementById('more').href = 'https://radovargic.github.io/' + (lang === 'sk' ? 'sk/' : '');
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* voľba platí aspoň do zatvorenia */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
    apply();
  }

  window.I18n = { t, number, date, apply, setLang };
})();
