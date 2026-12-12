const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('paver calculator explains how to plan excavation depth from the finished surface', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'paver-calculator.html'), 'utf8');

  assert.match(html, /Plan excavation from the finished paver surface downward: paver thickness \+ 1-inch bedding layer \+ the specified compacted base depth/);
  assert.match(html, /Set the finished elevation and slope first, then measure the excavation depth from that line—not from the current soil surface/);
});
