const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'baseboard-calculator.html'), 'utf8');

assert.match(html, /<title>Baseboard Calculator: Linear Feet, Waste & Board Lengths<\/title>/);
assert.match(html, /The calculator uses 3 feet per doorway as a quick planning deduction; measure wider openings separately before buying trim/);
assert.match(html, /For a 12 × 12 ft room with one 3 ft doorway: \(2 × \(12 \+ 12\) − 3\) × 1\.10 = 49\.5 ft, so the calculator rounds up to <strong>50 linear feet<\/strong>\./);
assert.match(html, /Make a wall-by-wall cut list before choosing stock lengths: use one piece on a wall when possible, put scarf joints away from outside corners, and reserve longer boards for the longest uninterrupted runs/);
assert.match(html, /Add the widths of only the openings that will not receive baseboard; do not subtract door casing or a doorway with trim that returns to the wall/);
assert.match(html, /href="\/crown-molding-calculator"/);
assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/baseboard-calculator">/);

const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
assert.equal(schema['@context'], 'https://schema.org');
assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
console.log('baseboard purchase planning, metadata, canonical, and FAQ schema verified');
