// Cloudflare Pages Function: /proxy?u=<https adresas>
// Tarpininkas gyviems duomenims ir GTFS (apeina CORS), leidžiami tik žinomi šaltiniai.
const ALLOW = new Set([
  'stops.lt', 'www.stops.lt',
  'files.mobilitydatabase.org',
  'visimarsrutai.lt', 'www.visimarsrutai.lt',
  'trcapi.dutrys.com',
  'jbb.ghsq.de',
]);

export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams.get('u');
  let target;
  try { target = new URL(q); } catch (e) { return text('Trūksta arba blogas u parametras', 400); }
  if (target.protocol !== 'https:' || !ALLOW.has(target.hostname)) return text('Šaltinis neleidžiamas', 403);

  const big = /\.zip$|\/gtfs\/?$|gtfs/i.test(target.pathname);   // GTFS archyvai
  const ttl = big ? 6 * 3600 : 8;                                 // GPS – 8 s, GTFS – 6 val.
  let up;
  try {
    up = await fetch(target.toString(), {
      headers: { 'user-agent': 'vilnius-transportas/3.0 (cloudflare)' },
      cf: { cacheTtl: ttl, cacheEverything: true },
    });
  } catch (e) { return text('Šaltinis nepasiekiamas: ' + e.message, 502); }

  const h = new Headers();
  const ct = up.headers.get('content-type'); if (ct) h.set('content-type', ct);
  h.set('cache-control', big ? 'public, max-age=3600' : 'no-store');
  h.set('access-control-allow-origin', '*');
  return new Response(up.body, { status: up.status, headers: h });
}

const text = (m, s) => new Response(m, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8' } });
