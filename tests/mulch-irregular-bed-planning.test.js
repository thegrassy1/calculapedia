const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'mulch-calculator.html'), 'utf8');

assert.match(html, /For a tapered bed, divide it into simple rectangles and triangles, calculate each area, and add them before entering the total/);
assert.match(html, /Use the finished spread area rather than the bed&rsquo;s edge-to-edge measurement where edging, shrubs, or a path will not receive mulch/);
assert.match(html, /A 100 sq ft bed at 3 inches needs 25 cubic feet, which is 0\.93 cubic yards or 13 two-cubic-foot bags after rounding up/);
assert.match(html, /href="\/compost-calculator"/);
assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/mulch-calculator">/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
assert.equal(schema['@context'], 'https://schema.org');
assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
console.log('mulch irregular-bed planning, internal link, canonical, and FAQ schema verified');
