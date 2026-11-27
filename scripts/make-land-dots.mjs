// One-off: turns Natural Earth land (via world-atlas) into a dot path for the map.
// Run with `npm run dots` if you change STEP. Output: src/data/land-dots.json
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoBounds, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);

// split the MultiPolygon so each point is only tested against nearby polygons
const polys = [];
for (const f of land.features) {
  const g = f.geometry;
  const list = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
  for (const coords of list) {
    const geo = { type: 'Polygon', coordinates: coords };
    const [[w, s], [e, n]] = geoBounds(geo);
    polys.push({ geo, w, s, e, n });
  }
}

const STEP = 1.25;
let d = '';
for (let lat = 78; lat >= -56; lat -= STEP) {
  const shift = (Math.round((78 - lat) / STEP) % 2) * (STEP / 2);
  for (let lon = -180 + shift; lon < 180; lon += STEP) {
    const hit = polys.some(
      (p) => lat >= p.s && lat <= p.n && (p.w <= p.e ? lon >= p.w && lon <= p.e : lon >= p.w || lon <= p.e) && geoContains(p.geo, [lon, lat]),
    );
    if (hit) d += `M${+(lon + 180).toFixed(2)} ${+(90 - lat).toFixed(2)}h0`;
  }
}
writeFileSync('src/data/land-dots.json', JSON.stringify({ step: STEP, d }));
console.log('dots:', d.split('M').length - 1, 'bytes:', d.length);
