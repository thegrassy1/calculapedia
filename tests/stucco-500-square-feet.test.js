const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'stucco-calculator.html'), 'utf8');

assert.match(html, /How many bags of stucco do I need for 500 square feet\?/);
assert.match(html, /500 × 1\.10 ÷ 35 = 15\.71/);
assert.match(html, /round up to <strong>16 80 lb bags<\/strong>/);
assert.match(html, /500 × 1\.10 ÷ 25 = 22/);
assert.match(html, /round up to <strong>22 bags<\/strong>/);
console.log('stucco 500-square-foot coverage guidance verified');
