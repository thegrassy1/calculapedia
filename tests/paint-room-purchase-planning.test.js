const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'paint-calculator.html'), 'utf8');

assert.match(html, /<title>Paint Calculator: How Much Paint for a Room\? \(Gallons & Coats\)<\/title>/);
assert.match(html, /<meta name="description" content="Calculate paint for a room from wall size, coats, doors, and windows\. Get gallons to buy plus practical coverage, primer, and purchase-planning guidance\.">/);
assert.match(html, /The formula is \(2 × \(length \+ width\) × wall height − opening allowances\) × coats ÷ 350/);
assert.match(html, /The calculator rounds the purchase quantity up to whole gallons; it does not add a separate waste allowance/);
assert.match(html, /For a 12 ft × 12 ft room with 8 ft walls, one standard door, two standard windows, and two coats/);
assert.match(html, /If the walls are very porous, heavily textured, repaired, or changing from a dark color, start with the product label rather than assuming 350 sq ft per gallon/);
assert.match(html, /Primer is a separate material estimate/);
assert.match(html, /href="\/drywall-calculator"/);
assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/paint-calculator">/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
assert.equal(schema['@context'], 'https://schema.org');
assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
console.log('paint room purchase guidance, metadata, canonical, internal link, and FAQ schema verified');
