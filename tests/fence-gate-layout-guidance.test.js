const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('fence calculator explains how gates and partial sections change a panel layout', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'fence-calculator.html'), 'utf8');

  assert.match(html, /Enter only the length that will receive panels; keep each gate opening out of that run/);
  assert.match(html, /A gate normally needs its own hinge and latch posts/);
  assert.match(html, /When the panel count is not whole, plan the last bay before buying/);
  assert.match(html, /do not assume the calculator&rsquo;s extra end post is a gate post/);
});
