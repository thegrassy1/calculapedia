const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

test('gravel calculator explains ordering by supplier product and compaction plan', () => {
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist/gravel-calculator.html'), 'utf8');

  assert.match(html, /Gravel Calculator for Driveways & Paths \| Tons & Yards/);
  assert.match(html, /use the supplier&rsquo;s stated weight for the specific product/);
  assert.match(html, /Measure the finished area and design depth before ordering/);
  assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/gravel-calculator">/);
  assert.match(html, /application\/ld\+json/);
});
