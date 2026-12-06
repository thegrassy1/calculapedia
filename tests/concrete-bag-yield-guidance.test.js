const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('concrete calculator explains its bag-yield assumption', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'concrete-calculator.html'), 'utf8');

  assert.match(html, /Why can the bag count differ from the package label\?/);
  assert.match(html, /The calculator uses planning yields of about 0\.45 cubic feet for a 60 lb bag and 0\.60 cubic feet for an 80 lb bag/);
  assert.match(html, /Use the yield printed on the specific mix you are buying as the final purchasing check/);
});
