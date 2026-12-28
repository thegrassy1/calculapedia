const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('stucco calculator keeps base and finish coats as separate material orders', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'stucco-calculator.html'), 'utf8');

  assert.match(html, /Should I combine base-coat and finish-coat bags in one estimate\?/);
  assert.match(html, /Estimate and round up each coat separately/);
  assert.match(html, /A combined bag count can hide that the products have different coverage, colors, or package sizes/);
  assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/stucco-calculator">/);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
  assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
});
