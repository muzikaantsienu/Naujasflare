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
