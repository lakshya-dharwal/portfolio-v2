// One-off: evenly spaced points on a sphere (Fibonacci lattice), kept where there's land
// (Natural Earth via world-atlas). Output: src/data/globe-dots.json as [lon, lat] pairs.
// Run with `npm run dots` if you change N.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoBounds, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);

const polys = [];
for (const f of land.features) {
  const g = f.geometry;
  for (const coords of g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]) {
    const geo = { type: 'Polygon', coordinates: coords };
    const [[w, s], [e, n]] = geoBounds(geo);
    polys.push({ geo, w, s, e, n });
  }
}
const inBox = (p, lon, lat) => lat >= p.s && lat <= p.n && (p.w <= p.e ? lon >= p.w && lon <= p.e : lon >= p.w || lon <= p.e);

const N = 16000;
const golden = Math.PI * (3 - Math.sqrt(5));
const out = [];
for (let i = 0; i < N; i++) {
  const y = 1 - (2 * (i + 0.5)) / N;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((i * golden * 180) / Math.PI) % 360) + 540) % 360 - 180;
  if (lat < -58) continue; // skip Antarctica, it just reads as a smudge
  if (polys.some((p) => inBox(p, lon, lat) && geoContains(p.geo, [lon, lat]))) out.push([+lon.toFixed(1), +lat.toFixed(1)]);
}
writeFileSync('src/data/globe-dots.json', JSON.stringify(out));
console.log('dots:', out.length);
