// One-off: the world as a plate of wells. A 96-column equirectangular grid; a well is "land"
// if its centre, or at least two of four points around it, fall on land (Natural Earth via
// world-atlas), so thin coasts and islands like Japan and the UK still show.
// Output: src/data/plate-map.json -> { cols, rows, lon0, lon1, lat0, lat1, land: "0101…" } (row by row).
// Run with `npm run plate` if you change the grid.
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
const wrap = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;
const isLand = (lon, lat) => {
  lon = wrap(lon);
  return polys.some((p) => inBox(p, lon, lat) && geoContains(p.geo, [lon, lat]));
};

// Start at the Bering Strait so no continent is cut in two; skip the poles and Antarctica.
const cols = 96;
const lon0 = -168, lon1 = lon0 + 360;
const step = (lon1 - lon0) / cols;
const lat0 = 76, lat1 = -50;
const rows = Math.round((lat0 - lat1) / step);

let bits = '';
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const lon = lon0 + (c + 0.5) * step;
    const lat = lat0 - (r + 0.5) * step;
    const q = step * 0.3;
    const around = [[-q, -q], [q, -q], [-q, q], [q, q]].filter(([dx, dy]) => isLand(lon + dx, lat + dy)).length;
    bits += isLand(lon, lat) || around >= 2 ? '1' : '0';
  }
}
writeFileSync('src/data/plate-map.json', JSON.stringify({ cols, rows, lon0, lon1, lat0, lat1: lat0 - rows * step, land: bits }));
console.log(`plate: ${cols}×${rows}, ${[...bits].filter((b) => b === '1').length} land wells`);
