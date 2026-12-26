// Cloudflare Worker: /proxy?u=<https adresas> (tarpininkas), visa kita – statiniai failai iš public/
import { collect, report, history, facts, journal } from './analytics.js';

const ALLOW = new Set([
  'stops.lt', 'www.stops.lt', 'm.stops.lt',
  'files.mobilitydatabase.org',
  'visimarsrutai.lt', 'www.visimarsrutai.lt',
  'trcapi.dutrys.com',
  'jbb.ghsq.de',
  'judu.lt', 'www.judu.lt',
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/proxy') return proxy(url);
    if (url.pathname === '/analitika') {
      try { return Response.json(await report(env), { headers: { 'cache-control': 'no-store' } }); }
      catch (e) { return text('Analitikos klaida: ' + e.message, 500); }
    }
    if (url.pathname === '/istorija') {
      try { return Response.json(await history(env, url.searchParams.get('k') || '', url.searchParams.get('d')), { headers: { 'cache-control': 'no-store' } }); }
      catch (e) { return text('Istorijos klaida: ' + e.message, 500); }
    }
    if (url.pathname === '/faktas') {
      try { return Response.json(await facts(env), { headers: { 'cache-control': 'no-store' } }); }
      catch (e) { return text('Fakto klaida: ' + e.message, 500); }
    }
    if (url.pathname === '/zurnalas') {
      try { return Response.json(await journal(env), { headers: { 'cache-control': 'no-store' } }); }
      catch (e) { return text('Žurnalo klaida: ' + e.message, 500); }
    }
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(collect(env));
  },
};

async function proxy(url) {
  let target;
  try { target = new URL(url.searchParams.get('u')); } catch (e) { return text('Trūksta arba blogas u parametras', 400); }
  if (target.protocol !== 'https:' || !ALLOW.has(target.hostname)) return text('Šaltinis neleidžiamas', 403);

  const big = !/\.pb$/i.test(target.pathname) && /\.zip$|\/gtfs\/?$|gtfs/i.test(target.pathname);   // GTFS archyvai
  const ttl = big ? 3600 : 8;                                     // GTFS – 1 val., GPS – 8 s
  let up;
  try {
    up = await fetch(target.toString(), {
      headers: { 'user-agent': 'vilnius-transportas/3.1 (cloudflare)' },
      cf: { cacheTtl: ttl, cacheEverything: true },
    });
  } catch (e) { return text('Šaltinis nepasiekiamas: ' + e.message, 502); }

  const h = new Headers();
  const ct = up.headers.get('content-type'); if (ct) h.set('content-type', ct);
  h.set('cache-control', big && up.ok ? 'public, max-age=1800' : 'no-store');
  h.set('access-control-allow-origin', '*');
  return new Response(up.body, { status: up.status, headers: h });
}

const text = (m, s) => new Response(m, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8' } });
