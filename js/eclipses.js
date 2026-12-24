/* Zatmenia Slnka a Mesiaca 2023–2040. Eclipse Predictions by Fred Espenak, NASA's GSFC (eclipse.gsfc.nasa.gov).
   [okamih maxima UT, S Slnko | M Mesiac, druh, šírka, dĺžka, trvanie úplnej/prstencovej fázy v s, gama, veľkosť, miesto en, miesto sk]
   Druh: T úplné, A prstencové, H hybridné, P čiastočné, N polotieňové.
   Gama: najmenšia vzdialenosť osi tieňa od stredu Zeme (Slnko) alebo Mesiaca od osi tieňa Zeme, v polomeroch Zeme, + na sever.
   Veľkosť: zakrytá časť priemeru Slnka, pri Mesiaci časť jeho priemeru v plnom tieni (záporná: mimo neho).
   Miesto: pri Slnku bod najväčšieho zatmenia, pri Mesiaci bod, kde je Mesiac počas maxima v nadhlavníku (na celé stupne). */
(function (root) {
  'use strict';
  const rows = [
    ['2023-04-20T04:16:44Z', 'S', 'H', -9.6, 125.78, 76, -0.3952, 1.0132, 'Timor Sea', 'Timorské more'],
    ['2023-05-05T17:22:52Z', 'M', 'N', -17, 98, 0, -1.0349, -0.0457, 'Indian Ocean', 'Indický oceán'],
    ['2023-10-14T17:59:29Z', 'S', 'A', 11.37, -83.1, 317, 0.3753, 0.952, 'Caribbean Sea, off Nicaragua', 'Karibské more pri Nikarague'],
    ['2023-10-28T20:14:04Z', 'M', 'P', 14, 52, 0, 0.9471, 0.122, 'Arabian Sea, off Yemen', 'Arabské more pri Jemene'],
    ['2024-03-25T07:12:45Z', 'M', 'N', -1, -106, 0, 1.0609, -0.1325, 'eastern Pacific Ocean', 'východný Tichý oceán'],
    ['2024-04-08T18:17:18Z', 'S', 'T', 25.29, -104.14, 268, 0.3431, 1.0566, 'Durango, Mexico', 'Durango, Mexiko'],
    ['2024-09-18T02:44:11Z', 'M', 'P', -3, -42, 0, -0.9792, 0.0848, 'north-eastern Brazil', 'severovýchodná Brazília'],
    ['2024-10-02T18:45:02Z', 'S', 'A', -21.95, -114.51, 445, -0.3509, 0.9326, 'South Pacific Ocean', 'južný Tichý oceán'],
    ['2025-03-14T06:58:41Z', 'M', 'T', 3, -102, 3924, 0.3484, 1.1784, 'eastern Pacific Ocean', 'východný Tichý oceán'],
    ['2025-03-29T10:47:21Z', 'S', 'P', 61, -77, 0, 1.0405, 0.9376, 'northern Quebec, Canada', 'severný Quebec, Kanada'],
    ['2025-09-07T18:11:43Z', 'M', 'T', -6, 87, 4926, -0.2752, 1.3619, 'Indian Ocean', 'Indický oceán'],
    ['2025-09-21T19:41:49Z', 'S', 'P', -61, 154, 0, -1.0651, 0.855, 'Southern Ocean', 'Južný oceán'],
    ['2026-02-17T12:11:54Z', 'S', 'A', -64.72, 86.75, 140, -0.9743, 0.963, 'off the coast of Antarctica', 'pri pobreží Antarktídy'],
    ['2026-03-03T11:33:37Z', 'M', 'T', 6, -171, 3498, -0.3765, 1.1507, 'central Pacific Ocean', 'stredný Tichý oceán'],
    ['2026-08-12T17:45:53Z', 'S', 'T', 65.22, -25.23, 138, 0.8977, 1.0386, 'off western Iceland', 'pri západnom Islande'],
    ['2026-08-28T04:12:49Z', 'M', 'P', -9, -63, 0, 0.4964, 0.9299, 'western Brazil', 'západná Brazília'],
    ['2027-02-06T15:59:35Z', 'S', 'A', -31.3, -48.47, 471, -0.2952, 0.9281, 'Atlantic Ocean, off southern Brazil', 'Atlantik pri južnej Brazílii'],
    ['2027-02-20T23:12:50Z', 'M', 'N', 10, 15, 0, -1.048, -0.0569, 'Chad–Cameroon border', 'hranica Čadu a Kamerunu'],
    ['2027-07-18T16:02:53Z', 'M', 'N', -22, 121, 0, -1.5758, -1.068, 'Western Australia', 'Západná Austrália'],
    ['2027-08-02T10:06:37Z', 'S', 'T', 25.5, 33.18, 383, 0.1421, 1.079, 'Luxor area, Egypt', 'okolie Luxoru, Egypt'],
    ['2027-08-17T07:13:43Z', 'M', 'N', -12, -108, 0, 1.2797, -0.5254, 'eastern Pacific Ocean', 'východný Tichý oceán'],
    ['2028-01-12T04:12:57Z', 'M', 'P', 23, -61, 0, 0.9817, 0.0662, 'Atlantic Ocean, north-east of the Caribbean', 'Atlantik severovýchodne od Karibiku'],
    ['2028-01-26T15:07:46Z', 'S', 'A', 2.96, -51.56, 627, 0.3901, 0.9208, 'Amapá, northern Brazil', 'Amapá, severná Brazília'],
    ['2028-07-06T18:19:40Z', 'M', 'P', -23, 86, 0, -0.7903, 0.3892, 'Indian Ocean', 'Indický oceán'],
    ['2028-07-22T02:55:26Z', 'S', 'T', -15.57, 126.71, 310, -0.6056, 1.056, 'Kimberley, Western Australia', 'Kimberley, Západná Austrália'],
    ['2028-12-31T16:51:58Z', 'M', 'T', 23, 108, 4278, 0.3258, 1.2463, 'southern China', 'južná Čína'],
    ['2029-01-14T17:12:31Z', 'S', 'P', 64, -114, 0, 1.0553, 0.8714, 'Northwest Territories, Canada', 'Severozápadné teritóriá, Kanada'],
    ['2029-06-12T04:04:56Z', 'S', 'P', 67, -66, 0, 1.2943, 0.4576, 'Baffin Island, Canada', 'Baffinov ostrov, Kanada'],
    ['2029-06-26T03:22:05Z', 'M', 'T', -23, -50, 6114, 0.0124, 1.8436, 'southern Brazil', 'južná Brazília'],
    ['2029-07-11T15:36:02Z', 'S', 'P', -64, -86, 0, -1.4191, 0.2303, 'Southern Ocean, west of the Antarctic Peninsula', 'Južný oceán západne od Antarktického polostrova'],
    ['2029-12-05T15:02:41Z', 'S', 'P', -68, 136, 0, -1.0609, 0.8911, 'Adélie Land, Antarctica', 'Adélina zem, Antarktída'],
    ['2029-12-20T22:41:54Z', 'M', 'T', 23, 19, 3222, -0.3811, 1.1174, 'southern Libya', 'južná Líbya'],
    ['2030-06-01T06:27:55Z', 'S', 'A', 56.52, 80.08, 321, 0.5626, 0.9443, 'western Siberia, Russia', 'západná Sibír, Rusko'],
    ['2030-06-15T18:33:16Z', 'M', 'P', -23, 82, 0, 0.7534, 0.5025, 'Indian Ocean', 'Indický oceán'],
    ['2030-11-25T06:50:19Z', 'S', 'T', -43.61, 71.24, 224, -0.3867, 1.0468, 'southern Indian Ocean', 'južný Indický oceán'],
    ['2030-12-09T22:27:33Z', 'M', 'N', 22, 21, 0, -1.0731, -0.1628, 'southern Libya', 'južná Líbya'],
    ['2031-05-07T03:50:44Z', 'M', 'N', -18, -59, 0, -1.0694, -0.0904, 'eastern Bolivia', 'východná Bolívia'],
    ['2031-05-21T07:14:46Z', 'S', 'A', 8.93, 71.74, 326, -0.197, 0.9589, 'Arabian Sea, near Lakshadweep, India', 'Arabské more pri Lakadivách, India'],
    ['2031-06-05T11:43:59Z', 'M', 'N', -21, -176, 0, 1.4731, -0.8199, 'Pacific Ocean, near Tonga', 'Tichý oceán pri Tonge'],
    ['2031-10-30T07:45:26Z', 'M', 'N', 15, -121, 0, 1.1773, -0.3204, 'eastern Pacific Ocean', 'východný Tichý oceán'],
    ['2031-11-14T21:06:12Z', 'S', 'H', -0.63, -137.63, 68, 0.3078, 1.0106, 'central Pacific Ocean', 'stredný Tichý oceán'],
    ['2032-04-25T15:13:32Z', 'M', 'T', -14, 131, 3930, -0.3558, 1.1913, 'Northern Territory, Australia', 'Severné teritórium, Austrália'],
    ['2032-05-09T13:25:23Z', 'S', 'A', -51.26, -7.06, 22, -0.9375, 0.9957, 'South Atlantic Ocean', 'južný Atlantik'],
    ['2032-10-18T19:02:21Z', 'M', 'T', 10, 71, 2826, 0.4169, 1.1028, 'Arabian Sea', 'Arabské more'],
    ['2032-11-03T05:32:54Z', 'S', 'P', 70, 133, 0, 1.0643, 0.8554, 'northern Yakutia, Russia', 'severné Jakutsko, Rusko'],
    ['2033-03-30T18:01:16Z', 'S', 'T', 71.31, -155.81, 157, 0.9778, 1.0462, 'near Utqiaġvik, Alaska', 'pri Utqiaġviku, Aljaška'],
    ['2033-04-14T19:12:31Z', 'M', 'T', -9, 72, 2952, 0.3954, 1.0944, 'Indian Ocean, near the Chagos Islands', 'Indický oceán pri Čagoských ostrovoch'],
    ['2033-09-23T13:53:11Z', 'S', 'P', -72, -121, 0, -1.1583, 0.689, 'off Marie Byrd Land, Antarctica', 'pri Zemi Marie Byrdovej, Antarktída'],
    ['2033-10-08T10:55:03Z', 'M', 'T', 6, -167, 4728, -0.2889, 1.3497, 'central Pacific Ocean', 'stredný Tichý oceán'],
    ['2034-03-20T10:17:25Z', 'S', 'T', 16.06, 22.23, 249, 0.2894, 1.0458, 'north-eastern Chad', 'severovýchodný Čad'],
    ['2034-04-03T19:05:39Z', 'M', 'N', -5, 75, 0, 1.1144, -0.2274, 'Indian Ocean', 'Indický oceán'],
    ['2034-09-12T16:18:07Z', 'S', 'A', -18.24, -72.61, 178, -0.3936, 0.9736, 'Pacific Ocean, off southern Peru', 'Tichý oceán pri južnom Peru'],
    ['2034-09-28T02:46:16Z', 'M', 'P', 1, -44, 0, -1.011, 0.0144, 'Atlantic Ocean, off northern Brazil', 'Atlantik pri severnej Brazílii'],
    ['2035-02-22T09:04:51Z', 'M', 'N', 9, -133, 0, -1.0367, -0.0535, 'eastern Pacific Ocean', 'východný Tichý oceán'],
    ['2035-03-09T23:04:32Z', 'S', 'A', -29.04, -154.95, 48, -0.4368, 0.9919, 'South Pacific Ocean', 'južný Tichý oceán'],
    ['2035-08-19T01:10:54Z', 'M', 'P', -12, -17, 0, 0.9433, 0.1037, 'South Atlantic Ocean', 'južný Atlantik'],
    ['2035-09-02T01:55:25Z', 'S', 'T', 29.09, 158.03, 174, 0.3727, 1.032, 'Pacific Ocean, south-east of Japan', 'Tichý oceán juhovýchodne od Japonska'],
    ['2036-02-11T22:11:44Z', 'M', 'T', 14, 31, 4470, -0.311, 1.2995, 'Sudan', 'Sudán'],
    ['2036-02-27T04:45:27Z', 'S', 'P', -72, -131, 0, -1.1942, 0.6286, 'off Antarctica', 'pri Antarktíde'],
    ['2036-07-23T10:30:44Z', 'S', 'P', -69, 4, 0, -1.425, 0.1991, 'off Queen Maud Land, Antarctica', 'pri Zemi kráľovnej Maud, Antarktída'],
    ['2036-08-07T02:51:10Z', 'M', 'T', -16, -41, 5718, 0.2004, 1.4544, 'eastern Brazil', 'východná Brazília'],
    ['2036-08-21T17:24:23Z', 'S', 'P', 71, 47, 0, 1.0825, 0.8622, 'Barents Sea', 'Barentsovo more'],
    ['2037-01-16T09:47:33Z', 'S', 'P', 69, 21, 0, 1.1477, 0.7049, 'northern Scandinavia', 'severná Škandinávia'],
    ['2037-01-31T14:00:16Z', 'M', 'T', 18, 153, 3822, 0.3619, 1.2074, 'western Pacific Ocean', 'západný Tichý oceán'],
    ['2037-07-13T02:39:13Z', 'S', 'T', -24.77, 139.07, 238, -0.7246, 1.0413, 'western Queensland, Australia', 'západný Queensland, Austrália'],
    ['2037-07-27T04:08:30Z', 'M', 'P', -20, -60, 0, -0.5582, 0.8095, 'northern Paraguay', 'severný Paraguaj'],
    ['2038-01-05T13:45:47Z', 'S', 'A', 2.1, -25.45, 198, 0.4169, 0.9728, 'Atlantic Ocean, near the equator', 'Atlantik blízko rovníka'],
    ['2038-01-21T03:48:29Z', 'M', 'N', 21, -54, 0, 1.071, -0.114, 'Atlantic Ocean', 'Atlantický oceán'],
    ['2038-06-17T02:43:39Z', 'M', 'N', -22, -41, 0, 1.3082, -0.5275, 'coast of Brazil, near Rio de Janeiro', 'pobrežie Brazílie pri Riu de Janeiro'],
    ['2038-07-02T13:31:31Z', 'S', 'A', 25.42, -21.89, 60, 0.0398, 0.9911, 'Atlantic Ocean, off Western Sahara', 'Atlantik pri Západnej Sahare'],
    ['2038-07-16T11:34:32Z', 'M', 'N', -23, -172, 0, -1.2837, -0.4952, 'South Pacific Ocean', 'južný Tichý oceán'],
    ['2038-12-11T17:43:36Z', 'M', 'N', 22, 93, 0, -1.1448, -0.2892, 'western Myanmar', 'západné Mjanmarsko'],
    ['2038-12-26T00:58:46Z', 'S', 'T', -40.27, 163.95, 138, -0.2881, 1.0268, 'Tasman Sea', 'Tasmanovo more'],
    ['2039-06-06T18:53:01Z', 'M', 'P', -22, 77, 0, 0.546, 0.8846, 'Indian Ocean', 'Indický oceán'],
    ['2039-06-21T17:11:29Z', 'S', 'A', 78.88, -102.11, 245, 0.8312, 0.9454, 'Canadian Arctic islands', 'kanadské arktické ostrovy'],
    ['2039-11-30T16:55:03Z', 'M', 'P', 21, 104, 0, -0.4721, 0.9426, 'northern Vietnam', 'severný Vietnam'],
    ['2039-12-15T16:22:21Z', 'S', 'T', -80.86, 172.8, 111, -0.9458, 1.0356, 'Antarctica, near the Ross Ice Shelf', 'Antarktída pri Rossovom ľadovom šelfe'],
    ['2040-05-11T03:41:37Z', 'S', 'P', -63, 174, 0, -1.2529, 0.5306, 'Southern Ocean, south of New Zealand', 'Južný oceán južne od Nového Zélandu'],
    ['2040-05-26T11:44:57Z', 'M', 'T', -21, -177, 5532, -0.1872, 1.5348, 'Pacific Ocean, near Tonga', 'Tichý oceán pri Tonge'],
    ['2040-11-04T19:07:37Z', 'S', 'P', 62, -53, 0, 1.0993, 0.8074, 'Davis Strait, off Greenland', 'Davisov prieliv pri Grónsku'],
    ['2040-11-18T19:03:15Z', 'M', 'T', 20, 70, 5268, 0.2361, 1.3974, 'Arabian Sea, off India', 'Arabské more pri Indii'],
  ];
  const list = rows.map(([time, body, kind, latitude, longitude, duration, gamma, magnitude, en, sk]) => (
    { t: Date.parse(time) / 86400000, body, kind, latitude, longitude, duration, gamma, magnitude, place: { en, sk } }));

  /** Posledných n zatmení pred okamihom t (najnovšie prvé) a najbližších n po ňom. */
  const around = (t, n = 10) => ({
    past: list.filter((e) => e.t <= t).slice(-n).reverse(),
    future: list.filter((e) => e.t > t).slice(0, n),
  });

  /** Zatmenie, ktorého maximum je do jedného dňa od okamihu t. */
  const near = (t) => list.find((e) => Math.abs(e.t - t) < 1) || null;

  root.Eclipses = { list, around, near };
  if (typeof module !== 'undefined') module.exports = root.Eclipses;
})(typeof window !== 'undefined' ? window : globalThis);
