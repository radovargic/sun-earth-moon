"""Vytvorí tests/reference.json z pôvodnej verzie v Pythone.
Použitie: python3 -B make_reference.py <priečinok so simulacia.py>"""
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, sys.argv[1])
from astronomia import parse_local  # noqa: E402
from simulacia import model  # noqa: E402

random.seed(1)
cases = [('2026-11-01T18:00', 48.15, 17.107, None), ('2026-06-21T12:00', 80, 17.107, None),
         ('2026-12-21T12:00', 80, 17.107, None), ('2026-06-21T12:00', 48.15, 17.107, 0),
         ('2026-03-29T12:00', 48.15, 17.107, None), ('2026-10-25T02:30', 48.15, 17.107, None),
         ('2026-10-25T12:00', -33.93, 18.417, None), ('2026-03-20T12:00', 90, 0, None),
         ('2026-03-20T12:00', -90, 0, None), ('1900-01-02T00:00', 0, -180, 45), ('2100-12-30T23:59', 0, 180, None)]
for _ in range(60):
    date = f'{random.randint(1901, 2099)}-{random.randint(1, 12):02}-{random.randint(1, 28):02}'
    cases.append((f'{date}T{random.randint(4, 23):02}:{random.randint(0, 59):02}', round(random.uniform(-90, 90), 2),
                  round(random.uniform(-180, 180), 3), random.choice([None, None, round(random.uniform(0, 45), 2)])))

out = []
for local, lat, lon, tilt in cases:
    m = model(parse_local(local), lat, lon, tilt)
    out.append(dict(local=local, lat=lat, lon=lon, setTilt=tilt, t=m['t'], name=m['name'], season=m['season'],
                    zone=m['zone'], status=m['solar_status'], samples=len(m['timeline']),
                    values=[m['phase'], m['disk_phase'], m['illumination'], m['age'], m['observer'], m['tilt'],
                            m['sun_longitude'], m['hour']]
                    + [m[b][k] for b in ('sun', 'moon') for k in ('east', 'north', 'y', 'altitude', 'azimuth', 'dec')]
                    + [m['moon']['rotation']],
                    events=[m[k] for k in ('sunrise', 'sunset', 'moonrise', 'moonset')]))
Path(__file__).with_name('reference.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(out), 'prípadov')
