const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('asphalt calculator explains how to measure an irregular driveway before estimating tonnage', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'asphalt-calculator.html'), 'utf8');

  assert.match(html, /For an L-shaped driveway, measure each rectangular section separately and add the areas before calculating tonnage/);
  assert.match(html, /For a triangular flare or apron, use base × height ÷ 2/);
  assert.match(html, /Use the finished paved area—not the lot size or the gravel base footprint/);
});
