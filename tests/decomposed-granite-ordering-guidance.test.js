const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('decomposed granite calculator separates finished depth from supplier ordering assumptions', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'decomposed-granite-calculator.html'), 'utf8');

  assert.match(html, /Should I order extra decomposed granite for compaction\?/);
  assert.match(html, /Enter the finished compacted depth you want, then confirm whether the supplier quotes its coverage or tonnage loose or compacted/);
  assert.match(html, /Do not apply a universal compaction percentage: material gradation, moisture, and the supplier(?:'|&rsquo;)s stated yield can change the delivered quantity/);
  assert.match(html, /<a href="\/gravel-calculator">gravel calculator<\/a>/);
  assert.match(html, /Calculate a base layer separately from the DG topping; they can have different depths and material weights/);
});
