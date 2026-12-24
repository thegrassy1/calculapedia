const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'crown-molding-calculator.html'), 'utf8');

assert.match(html, /<title>Crown Molding Calculator — Linear Feet, Stock Lengths &amp; Waste<\/title>/);
assert.match(html, /For a room with four walls, add every wall length; do not use the floor area/);
assert.match(html, /Divide the waste-adjusted total by the stock length you can actually buy, then round up to whole pieces/);
assert.match(html, /A 14 ft × 12 ft room has a 52 ft ceiling perimeter/);
assert.match(html, /Buy an extra length when a long wall, a visible outside corner, or a complex return leaves little usable offcut/);
assert.match(html, /href="\/baseboard-calculator"/);
assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/crown-molding-calculator">/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
assert.equal(schema['@context'], 'https://schema.org');
assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
console.log('crown molding purchase planning, metadata, canonical, and FAQ schema verified');
