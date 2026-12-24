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
