const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync, rmSync } = require('node:fs');

execFileSync(process.execPath, ['build.js'], { stdio: 'inherit' });
const html = readFileSync('dist/roofing-calculator.html', 'utf8');

assert.match(html, /Roof Shingle Calculator: Bundles, Squares & Waste/);
assert.match(html, /Measure each roof plane separately/);
assert.match(html, /rake edges and eaves/);
assert.match(html, /measure rake edges and eaves for starter-strip shingles/);

rmSync('dist', { recursive: true, force: true });
console.log('roofing calculator content verified');
