const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('roofing calculator distinguishes field shingles from starter and ridge materials', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'roofing-calculator.html'), 'utf8');

  assert.match(html, /The bundle estimate is for field shingles only; price starter-strip shingles, ridge caps, underlayment, flashing, and fasteners separately/);
  assert.match(html, /Use the coverage printed on the exact shingle package to confirm bundles per square before ordering/);
  assert.match(html, /For a simple gable roof, 10% is a planning allowance; use 15% when hips, valleys, dormers, or many penetrations create more cuts/);
  assert.match(html, /Estimate starter and ridge materials from linear feet, not roof squares/);
});
