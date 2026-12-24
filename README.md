# Sun, Earth and Moon

An interactive classroom simulation of the Sun, Earth and Moon, in English and Slovak.

- One date and time drives everything: Moon phase, season, and the local sky.
- Sky map as seen looking up: north at the top, east on the left, west on the right.
- Rising and setting times, daily paths, and the Moon's tilt relative to the horizon, for any latitude and longitude.
- Adjustable axial tilt as an experiment.
- Playback from a day in 2 minutes to a year in 30 seconds.

Everything runs in the browser, with no server and no libraries.

## Accuracy

Approximate ephemerides for 1900–2100 after [Paul Schlyter](https://stjarnhimlen.se/comp/ppcomp.html), including the main lunar perturbations and parallax.
Rising and setting refer to the geometric centre of the body, without refraction.
Times are always in the Europe/Bratislava zone.
Eclipse times and places for 2023–2040 (`js/eclipses.js`) are Eclipse Predictions by Fred Espenak, NASA's GSFC, from the [NASA eclipse site](https://eclipse.gsfc.nasa.gov).
The telescope window shows the Sun and Moon to scale, including the Earth's shadow. Images: Moon – NASA's Scientific Visualization Studio (LRO, CGI Moon Kit); Sun – courtesy of NASA/SDO and the AIA, EVE, and HMI science teams.
Libration and terrain are not shown, and sizes and distances are not to scale.

## Run and test locally

Open `index.html` in a browser.

```bash
node tests/test_astronomy.js
```

The test compares the calculations with `tests/reference.json`, generated from the original Python version by `tests/make_reference.py`, and with NASA SKYCAL phases.

Calculations are in `js/astronomy.js`, drawing and controls in `js/app.js`, interface texts in `js/i18n.js`.

## Install and offline use

The web version is a PWA. In Chrome on Android, open the menu ⋮ → **Add to Home screen** → **Install**. After the first visit it also works without a connection.
Files available offline are listed in `sw.js`; add any new app file there.
