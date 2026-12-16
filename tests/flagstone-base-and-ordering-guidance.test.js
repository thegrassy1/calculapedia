const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('flagstone calculator separates stone ordering from dry-laid base planning', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'flagstone-calculator.html'), 'utf8');

  assert.match(html, /For a dry-laid patio, estimate the compacted base and bedding material separately from the flagstone/);
  assert.match(html, /The stone thickness field is for the flagstone itself; it is not the excavation depth/);
  assert.match(html, /Ask the supplier whether its tonnage coverage assumes the thickness range you selected/);
  assert.match(html, /href="\/gravel-calculator"/);
  assert.match(html, /href="\/sand-calculator"/);
});
