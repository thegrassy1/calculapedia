const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('tile overage calculator explains large-format tile layout planning', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'tile-calculator.html'), 'utf8');

  assert.match(html, /How much extra tile do I need for large-format tile\?/);
  assert.match(html, /Start with 10% for a simple rectangular layout, then use 15% if the room has many cuts, offsets, or out-of-square walls/);
  assert.match(html, /Dry-lay a row or make a scaled layout before ordering so you can check whether narrow perimeter cuts change the allowance/);
  assert.match(html, /Use the box coverage from the exact tile you choose and round the final result up to whole boxes/);
});
