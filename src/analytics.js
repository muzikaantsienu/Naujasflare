// Šios dienos analitika. Viena eilutė D1 bazėje; prasidėjus naujai dienai seni duomenys perrašomi.
import SHAPES from './routes.js';

const LIMIT = 250, TIMES = 3; // metrai; tiek matavimų iš eilės, kad nebūtų skaičiuojami GPS šuoliai
// atstumas metrais iki artimiausios maršruto linijos (nutraukiama, kai tik randama arčiau ribos)
export function distance(lines, lat, lon) {
  const px = lon * 65000, py = lat * 111200;
  let best = Infinity;
  for (const s of lines) {
    let ax = s[1] * 0.65, ay = s[0] * 1.112;
    for (let i = 2; i < s.length; i += 2) {
      const bx = s[i + 1] * 0.65, by = s[i] * 1.112, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
      let f = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
      f = f < 0 ? 0 : f > 1 ? 1 : f;
      const ex = px - ax - f * dx, ey = py - ay - f * dy, d = ex * ex + ey * ey;
      if (d < best) { if (d <= LIMIT * LIMIT) return Math.sqrt(d); best = d; }
      ax = bx; ay = by;
    }
  }
  return Math.sqrt(best);
}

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
// reiso faktas: mašina buvo prie trasos pradžios, o po kurio laiko pasiekė tos pačios trasos galą
const END = 250, MIN_TRIP = 300; // metrai ir sekundės
export function trip(v, path, route, lat, lon, sec) {
  const y = lat * 1e5, x = lon * 1e5;
  const near = (a, b) => Math.hypot((y - a) * 1.112, (x - b) * 0.65) <= END;
  if (v.sr !== route) { v.sr = route; v.st = {}; }
  const done = path.some((s, i) => v.st[i] != null && sec - v.st[i] >= MIN_TRIP && near(s[s.length - 2], s[s.length - 1]));
  if (done) { (v.tr || (v.tr = [])).push([sec, route]); v.st = {}; }
  path.forEach((s, i) => { if (near(s[0], s[1])) v.st[i] = sec; });
}
// visų mašinų šios dienos įvykdyti reisai (viena eilutė iš bazės)
export async function facts(env) {
  await table(env.DB);
  const S = await load(env.DB, clock().day), v = {};
  for (const k in S.v) if (S.v[k].tr) v[k] = S.v[k].tr;
  return { since: S.tsince ?? null, v };
}
// darbo žurnalas: viena eilutė per dieną, { mašina: { "maršrutas|grafikas": [pirmas, paskutinis] } }, saugoma 7 dienas
const jour = db => db.prepare('CREATE TABLE IF NOT EXISTS j (day TEXT PRIMARY KEY, data TEXT)').run();
const weekAgo = day => new Date(Date.parse(day + 'T12:00:00Z') - 6 * 864e5).toISOString().slice(0, 10);
export const grafikas = id => (/^[AT].+-(\d+)-\d+-\d{6}-[a-z0-9]+-\d{4}$/i.exec(id || '') || [])[1] || '';
export function note(J, key, route, gr, sec, metres = 0) {
  const m = J[key] || (J[key] = {}), id = route + '|' + gr;
  if (m[id]) m[id][1] = sec; else m[id] = [sec, sec, 0];
  m[id][2] = Math.round((m[id][2] || 0) + metres);
}
export async function journal(env) {
  await jour(env.DB);
  const { results } = await env.DB.prepare('SELECT day, data FROM j WHERE day >= ? ORDER BY day DESC').bind(weekAgo(clock().day)).all();
  return results.map(x => ({ day: x.day, v: JSON.parse(x.data) }));
}
export async function collect(env) {
  const res = await fetch('https://stops.lt/vilnius/gps_full.txt', { headers: { 'user-agent': 'vilnius-transportas/3.1 (cloudflare)' } });
  if (!res.ok) throw new Error('GPS HTTP ' + res.status);
  const lines = (await res.text()).trim().split(/\r?\n/), head = lines[0].replace(/^\ufeff/, '').split(',');
  const col = n => head.indexOf(n);
  const T = col('Transportas'), R = col('Marsrutas'), N = col('MasinosNumeris'), D = col('NuokrypisSekundemis'), W = col('MatavimoLaikas'), X = col('Ilguma'), Y = col('Platuma');
  if (Math.min(T, R, N, D, W, X, Y) < 0) throw new Error('Pasikeitė GPS failo stulpeliai');
  const { day, sec } = clock();
  await table(env.DB);
  const G = col('ReisoIdGTFS');
  await jour(env.DB);
  const jr = await env.DB.prepare('SELECT data FROM j WHERE day = ?').bind(day).first(), J = jr ? JSON.parse(jr.data) : {};
  const S = await load(env.DB, day), P = {};
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(',');
    if (!c[N] || !c[R]) continue;
    const d = c[D] ? +c[D] : NaN, w = +c[W], age = Math.abs(sec - (w % 86400));
    // praleidžiami seni matavimai ir didesni nei valandos nuokrypiai (dažniausiai klaidos)
    if (Math.min(age, 86400 - age) > 300) continue;
    const t = (c[T] || '')[0] === 'T' ? 'T' : 'A', key = t + c[N];
    const v = S.v[key] || (S.v[key] = { t, n: c[N], late: null, early: null });
    const path = SHAPES[t + '|' + c[R]];
    let x = +c[X], y = +c[Y];
    if (x > 1000) { x /= 1e6; y /= 1e6; }
    if (x && y) P[key] = [+y.toFixed(5), +x.toFixed(5), c[R]];
    // rida: tiesės tarp minutinių taškų; stovėjimo triukšmas (<30 m) ir šuoliai (>2 km) neskaičiuojami
    let step = 0;
    if (x && y) {
      if (v.p && sec - v.p[2] <= 180) step = Math.hypot((y - v.p[0]) * 111200, (x - v.p[1]) * 65000);
      if (!v.p || step >= 30 || sec - v.p[2] > 180) v.p = [y, x, sec];
      else v.p[2] = sec;
      if (step < 30 || step > 2000) step = 0;
    }
    note(J, key, c[R], G < 0 ? '' : grafikas(c[G]), sec, step);
    if (path && x && y) trip(v, path, c[R], y, x, sec);
    if (path && x && y && !(v.o && v.o.w === w)) { // tas pats matavimas neskaičiuojamas du kartus
      const m = Math.round(distance(path, y, x));
      if (m <= LIMIT) v.o = null;
      else {
        const o = v.o && v.o.r === c[R] ? v.o : { r: c[R], c: 0, m: 0, from: w };
        o.c++; o.w = w;
        if (m > o.m) Object.assign(o, { m, y, x });
        v.o = o;
        if (o.c >= TIMES && (!v.off || o.m >= v.off.m)) v.off = { r: o.r, m: o.m, from: o.from, to: w, y: o.y, x: o.x };
      }
    }
    if (!Number.isFinite(d) || Math.abs(d) > 3600) continue;
    if (d > 0 && (!v.late || d > v.late[0])) v.late = [d, c[R], w];
    if (d < 0 && (!v.early || d < v.early[0])) v.early = [d, c[R], w];
    const r = S.r[t + '|' + c[R]] || (S.r[t + '|' + c[R]] = [0, 0]);
    r[0] += d; r[1]++;
  }
  // judėjimo istorija: viena eilutė per minutę, saugoma 7 dienas
  await hist(env.DB);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM h WHERE day < ?').bind(weekAgo(day)),
    env.DB.prepare('INSERT OR REPLACE INTO h (day, m, data) VALUES (?, ?, ?)').bind(day, Math.floor(sec / 60), JSON.stringify(P)),
  ]);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM j WHERE day < ?').bind(weekAgo(day)),
    env.DB.prepare('INSERT OR REPLACE INTO j (day, data) VALUES (?, ?)').bind(day, JSON.stringify(J)),
  ]);
  S.since = S.since ?? sec; S.tsince = S.tsince ?? sec; S.last = sec;
  await env.DB.prepare('INSERT OR REPLACE INTO a (id, day, data) VALUES (1, ?, ?)').bind(day, JSON.stringify(S)).run();
}
const hist = db => db.prepare('CREATE TABLE IF NOT EXISTS h (day TEXT, m INTEGER, data TEXT, PRIMARY KEY (day, m))').run();
// vienos mašinos pasirinktos (arba šios) dienos taškai: [[minutė nuo vidurnakčio, plat., ilg., maršrutas], ...]
export async function history(env, key, date) {
  if (!/^[AT][^"\\]{1,20}$/.test(key)) return [];
  await hist(env.DB);
  const { results } = await env.DB.prepare('SELECT m, json_extract(data, ?) AS p FROM h WHERE day = ? ORDER BY m')
    .bind('$."' + key + '"', /^\d{4}-\d\d-\d\d$/.test(date || '') ? date : clock().day).all();
  return results.filter(x => x.p).map(x => [x.m, ...JSON.parse(x.p)]);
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
  const off = all.filter(v => v.off).sort((a, b) => b.off.m - a.off.m).slice(0, 30).map(v => ({ t: v.t, n: v.n, ...v.off }));
  return { off, day, since: S.since, last: S.last, late: top('late', 1), early: top('early', -1), routes };
}
