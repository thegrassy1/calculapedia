const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');

test('drywall calculator explains opening limits, separate ceilings, and package planning', () => {
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'drywall-calculator.html'), 'utf8');

  assert.match(html, /<title>Drywall Calculator: How Many Sheets Do I Need\? \(Walls & Ceiling\)<\/title>/);
  assert.match(html, /<meta name="description" content="Calculate drywall sheets for room walls, then plan ceiling sheets separately\. Includes a 10% cut allowance, sheet-size guidance, and material-only cost estimate\.">/);
  assert.match(html, /Do not subtract a small door or window opening from this quick wall estimate/);
  assert.match(html, /Treat the ceiling as a separate area: length × width/);
  assert.match(html, /Plan joints so their edges land on framing, and choose a sheet length that reduces end joints/);
  assert.match(html, /The optional price is your per-sheet estimate only; it excludes fasteners, joint compound, tape, corner bead, delivery, tax, and labor/);
  assert.match(html, /href="\/joint-compound-calculator"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/drywall-calculator">/);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
});
