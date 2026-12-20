const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');

test('flooring calculator explains whole-box ordering and layout-specific waste', () => {
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'flooring-calculator.html'), 'utf8');

  assert.match(html, /<title>Flooring Calculator: How Many Boxes Do I Need\? \(With Waste\)<\/title>/);
  assert.match(html, /<meta name="description" content="Calculate flooring boxes from room size and box coverage\. Use a 10% waste allowance for a straight layout, round up to whole boxes, and plan purchases by product lot\.">/);
  assert.match(html, /Multiply the measured floor area by 1\.10, divide by the coverage printed on the exact box, then round up to a whole box/);
  assert.match(html, /For a 12 ft × 10 ft room and 20 sq ft per box, 120 sq ft × 1\.10 = 132 sq ft; 132 ÷ 20 = 6\.6, so buy 7 boxes/);
  assert.match(html, /Start with 10% extra for a straight rectangular layout; use 15% as a planning allowance for diagonal layouts, several small rooms, or many doorways/);
  assert.match(html, /The price is your per-box estimate only; it does not include underlayment, trim, transition pieces, delivery, tax, or installation/);
  assert.match(html, /href="\/underlayment-calculator"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/flooring-calculator">/);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
});
