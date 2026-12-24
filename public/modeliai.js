// Modeliai pagal garažo nr. T = troleibusas, A = autobusas.
// Galima rašyti vieną numerį ('1724') arba intervalą ('2770-2786').
const MODELIAI = {
  T: {
    '1674-1682': 'Solaris Trollino II 15 AC',
    '1692': 'Solaris Trollino II 15 AC',
    '1698-1705': 'Solaris Trollino II 15 AC',
    '1707': 'Solaris Trollino II 15 AC',
    '1709-1710': 'Solaris Trollino II 15 AC',
    '1719': 'MAZ-203T',
    '1721-1745': 'Solaris Trollino IV 12 Škoda',
    '1811-1860': 'Škoda 32Tr SOR',
    '1861-1862': 'Solaris Trollino IV 18 Medcom',
    '1893-1908': 'Solaris Trollino IV 18 Medcom',
    '1910-1911': 'Solaris Trollino IV 18 Medcom',
    '2683-2691': 'Solaris Trollino II 15 AC',
    '2693-2697': 'Solaris Trollino II 15 AC',
    '2708': 'Solaris Trollino II 15 AC',
    '2711-2717': 'Solaris Trollino II 15 AC',
    '2746-2761': 'Solaris Trollino IV 12 Škoda',
    '2770-2810': 'Škoda 32Tr SOR',
    '2863-2892': 'Solaris Trollino IV 18 Medcom',
    '2909': 'Solaris Trollino IV 18 Medcom',
  },
  A: {},
};
function modelis(t, n) {
  n = garazas(t, n);
  const m = MODELIAI[t] || {};
  if (m[n]) return m[n];
  for (const k in m) {
    const [a, b] = k.split('-').map(Number);
    if (b && +n >= a && +n <= b) return m[k];
  }
  return '';
}

// Informacija apie modelius (skiltis „Modeliai“)
const TINKLAS = 'Kontaktinis tinklas', BAT = 'Kontaktinis tinklas + baterijos';
const MODELIU_INFO = {
  'Solaris Trollino II 15 AC': { metai: '2004–2006', tipas: '15 m', energija: TINKLAS },
  'Solaris Trollino IV 12 Škoda': { metai: '2018', tipas: '12 m', energija: TINKLAS },
  'Škoda 32Tr SOR': { metai: '2024', tipas: '12 m', energija: BAT },
  'Solaris Trollino IV 18 Medcom': { metai: '2026', tipas: '18 m sudurtinis', energija: BAT },
};
function metai(t, n) {
  const m = modelis(t, n), i = MODELIU_INFO[m];
  if (!i) return '';
  if (m !== 'Solaris Trollino II 15 AC') return i.metai;
  const x = +n, yra = (...r) => r.some(([a, b = a]) => x >= a && x <= b);
  if (yra([1707], [1709, 1710], [2708], [2713, 2717])) return '2006';
  if (yra([1692], [1698, 1705], [2689, 2697], [2711, 2712])) return '2005';
  return '2004';
}
// pirmas garažo nr. skaitmuo nurodo troleibusų parką
const parkas = (t, n) => t !== 'T' ? '' : ({ 1: 'Antakalnio TD (1 parkas)', 2: 'Viršuliškių TD (2 parkas)' })[String(n)[0]] || '';

// Troleibusų valstybiniai nr. (atsarginiai, jei stops.lt jų neatsiunčia)
const NUMERIAI = {
  1674:'BNA 674', 1675:'BNA 675', 1676:'BNA 676', 1677:'BNA 677', 1678:'BNA 678', 1679:'BNA 679',
  1680:'BNA 680', 1681:'BNA 681', 1682:'BNA 682', 1692:'BNA 692', 1698:'BNA 698', 1699:'BNA 699',
  1700:'BNA 700', 1701:'BNA 701', 1702:'BNA 702', 1703:'BNA 703', 1704:'KDT 642', 1705:'BNA 705',
  1707:'BNA 707', 1709:'BNA 709', 1710:'BNA 710', 1721:'KSU 343', 1722:'KSU 495', 1723:'KSV 298',
  1724:'KTF 622', 1725:'KTF 621', 1726:'KTK 744', 1727:'KTK 745', 1728:'KUD 073', 1729:'KUD 074',
  1730:'KUD 076', 1731:'KUN 260', 1732:'KUN 263', 1733:'KUN 262', 1734:'KUN 268', 1735:'KUN 267',
  1736:'KZC 332', 1737:'KZC 339', 1738:'KZC 327', 1739:'KZP 296', 1740:'KZC 337', 1741:'KZC 335',
  1742:'KZP 292', 1743:'KZC 341', 1744:'KZP 291', 1745:'KZC 330', 1811:'EC 5210', 1812:'EC 3546',
  1813:'EC 3541', 1814:'EC 5204', 1815:'EC 5203', 1816:'EC 5208', 1817:'EC 5205', 1818:'EC 5217',
  1819:'EC 3542', 1820:'EC 5206', 1821:'EC 5195', 1822:'EC 5193', 1823:'EC 2118', 1824:'EC 2115',
  1825:'EC 2114', 1826:'EB 9918', 1827:'EB 9923', 1828:'EB 9914', 1829:'EB 9926', 1830:'EB 9924',
  1831:'EB 9916', 1832:'EB 9927', 1833:'EB 9840', 1834:'EB 9915', 1835:'EB 9930', 1836:'EB 9928',
  1837:'EB 9934', 1838:'EB 9931', 1839:'EB 9838', 1840:'EB 9932', 1841:'EB 9935', 1842:'EB 9839',
  1843:'EB 9740', 1844:'EB 9753', 1845:'EB 9742', 1846:'EB 9741', 1847:'EB 9749', 1848:'EB 9748',
  1849:'EB 9747', 1850:'EB 9746', 1851:'EB 9751', 1852:'EB 9743', 1853:'EB 9754', 1854:'EB 9745',
  1855:'EB 9750', 1856:'EB 9739', 1857:'EB 9752', 1858:'EB 8647', 1859:'EB 8654', 1860:'EB 8652',
  1861:'OBO 355', 1862:'OBO 351', 1893:'OBU 192', 1894:'OBU 185', 1895:'OCA 436', 1896:'OCA 424',
  1897:'OCA 426', 1898:'OCA 435', 1899:'OCA 416', 1900:'OCA 429', 1901:'OCA 422', 1902:'OCA 430',
  1903:'OCA 408', 1904:'OCA 418', 1905:'OCA 396', 1906:'OCA 427', 1907:'OCA 402', 1908:'OCA 423',
  2683:'BNA 683', 2684:'BNA 684', 2685:'BNA 685', 2686:'BNA 686', 2687:'BNA 687', 2688:'BNA 688',
  2689:'NGS 417', 2690:'BNA 690', 2691:'BNA 691', 2693:'BNA 693', 2694:'BNA 694', 2695:'BNA 695',
  2696:'BNA 696', 2697:'BNA 697', 2708:'NRL 370', 2711:'BNA 711', 2712:'BNA 712', 2713:'BNA 713',
  2714:'BNA 714', 2715:'BNA 715', 2716:'BNA 716', 2717:'BNA 717', 2746:'KTK 266', 2747:'KTK 270',
  2748:'KTK 269', 2749:'KTK 743', 2750:'KTK 748', 2751:'KUD 585', 2752:'KUD 584', 2753:'KUM 992',
  2754:'KUM 991', 2755:'KUN 264', 2756:'KZC 342', 2757:'KZP 293', 2758:'KZP 295', 2759:'KZC 329',
  2760:'KZC 334', 2761:'KZP 294', 2770:'EB 8648', 2771:'EB 8649', 2772:'EB 8651', 2773:'EB 8656',
  2774:'EB 8657', 2775:'EB 8658', 2776:'EB 8661', 2777:'EB 8662', 2778:'EB 8663', 2779:'EB 8671',
  2780:'EB 8674', 2781:'EB 8670', 2782:'EB 8653', 2783:'EB 8665', 2784:'EB 8672', 2785:'EB 8667',
  2786:'EB 8673', 2787:'EB 8659', 2788:'EB 8664', 2789:'EB 8650', 2790:'EC 3385', 2791:'EC 3386',
  2792:'EC 3387', 2793:'EC 3389', 2794:'EC 3392', 2795:'EC 3394', 2796:'EC 3396', 2797:'EC 3459',
  2798:'EC 3461', 2799:'EC 3462', 2800:'EC 3463', 2801:'EC 3464', 2802:'EC 3466', 2803:'EC 3467',
  2804:'EC 3468', 2805:'EC 3469', 2806:'EC 3470', 2807:'EC 5201', 2808:'EC 5194', 2809:'EC 5214',
  2810:'EC 5197', 2863:'OBO 348', 2864:'OBO 347', 2865:'OBO 344', 2866:'OBO 341', 2867:'OBO 356',
  2868:'OBO 346', 2869:'OBO 342', 2870:'OBO 349', 2871:'OBO 354', 2872:'OBO 357', 2873:'OBU 179',
  2874:'OBU 213', 2875:'OBU 207', 2876:'OBU 203', 2877:'OBU 198', 2878:'OBU 193', 2879:'OBU 187',
  2880:'OBU 182', 2881:'OBU 180', 2882:'OBU 184', 2883:'OBU 194', 2884:'OBU 204', 2885:'OBU 209',
  2886:'OBU 189', 2887:'OBU 215', 2888:'OBU 221', 2889:'OBU 258', 2890:'OBU 217', 2891:'OBU 208',
  2892:'OBU 196', 2909:'OCA 445',
};

// valstybinis nr.: pirma iš stops.lt, jei nėra – iš sąrašo
const PLN = v => PL[key(v)] || (v.t === 'T' && NUMERIAI[v.n]) || '';
// jei garažo nr. nežinomas, modelis atpažįstamas pagal valstybinį nr.
function garazas(t, n) {
  if (t !== 'T' || NUMERIAI[n] || typeof PL === 'undefined') return n;
  const p = (PL[t + n] || '').replace(/\s/g, '');
  return (p && Object.keys(NUMERIAI).find(k => NUMERIAI[k].replace(/\s/g, '') === p)) || n;
}
