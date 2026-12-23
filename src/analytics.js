// Šios dienos analitika. Viena eilutė D1 bazėje; prasidėjus naujai dienai seni duomenys perrašomi.
const clock = () => {
  const s = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Vilnius' });
  const [day, t] = s.split(' '), [h, m, sc] = t.split(':').map(Number);
  return { day, sec: h * 3600 + m * 60 + sc };
};
const table = db => db.prepare('CREATE TABLE IF NOT EXISTS a (id INTEGER PRIMARY KEY, day TEXT, data TEXT)').run();
async function load(db, day) {
  const row = await db.prepare('SELECT day, data FROM a WHERE id = 1').first();
  return row && row.day === day ? JSON.parse(row.data) : { since: null, last: null, v: {}, r: {} };
}
export async function collect(env) {
  const res = await fetch('https://stops.lt/vilnius/gps_full.txt', { headers: { 'user-agent': 'vilnius-transportas/3.1 (cloudflare)' } });
  if (!res.ok) throw new Error('GPS HTTP ' + res.status);
  const lines = (await res.text()).trim().split(/\r?\n/), head = lines[0].replace(/^\ufeff/, '').split(',');
  const col = n => head.indexOf(n);
  const T = col('Transportas'), R = col('Marsrutas'), N = col('MasinosNumeris'), D = col('NuokrypisSekundemis'), W = col('MatavimoLaikas');
  if (Math.min(T, R, N, D, W) < 0) throw new Error('Pasikeitė GPS failo stulpeliai');
  const { day, sec } = clock();
  await table(env.DB);
  const S = await load(env.DB, day);
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(',');
    if (!c[N] || !c[R] || !c[D]) continue;
    const d = +c[D], w = +c[W], age = Math.abs(sec - (w % 86400));
    // praleidžiami seni matavimai ir didesni nei valandos nuokrypiai (dažniausiai klaidos)
    if (!Number.isFinite(d) || Math.abs(d) > 3600 || Math.min(age, 86400 - age) > 300) continue;
    const t = (c[T] || '')[0] === 'T' ? 'T' : 'A', key = t + c[N];
    const v = S.v[key] || (S.v[key] = { t, n: c[N], late: null, early: null });
    if (d > 0 && (!v.late || d > v.late[0])) v.late = [d, c[R], w];
    if (d < 0 && (!v.early || d < v.early[0])) v.early = [d, c[R], w];
    const r = S.r[t + '|' + c[R]] || (S.r[t + '|' + c[R]] = [0, 0]);
    r[0] += d; r[1]++;
  }
  S.since = S.since ?? sec; S.last = sec;
  await env.DB.prepare('INSERT OR REPLACE INTO a (id, day, data) VALUES (1, ?, ?)').bind(day, JSON.stringify(S)).run();
}
export async function report(env) {
  const { day } = clock();
  await table(env.DB);
  const S = await load(env.DB, day), all = Object.values(S.v);
  const top = (k, dir) => all.filter(v => v[k]).sort((a, b) => dir * (b[k][0] - a[k][0])).slice(0, 15)
    .map(v => ({ t: v.t, n: v.n, d: v[k][0], r: v[k][1], w: v[k][2] }));
  const routes = Object.entries(S.r).filter(([, x]) => x[1] >= 10)
    .map(([k, x]) => ({ t: k[0], r: k.slice(2), d: Math.round(x[0] / x[1]) }))
    .sort((a, b) => b.d - a.d).slice(0, 15);
  return { day, since: S.since, last: S.last, late: top('late', 1), early: top('early', -1), routes };
}
