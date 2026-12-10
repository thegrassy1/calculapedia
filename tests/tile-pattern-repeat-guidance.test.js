const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'tile-calculator.html'), 'utf8');

assert.match(html, /Does a repeating tile pattern need extra overage\?/);
assert.match(html, /Start with 15% for a repeating pattern and follow the manufacturer&rsquo;s stated repeat and layout instructions/);
assert.match(html, /Do not assume offcuts will work in the next repeat/);
console.log('tile repeating-pattern overage guidance verified');
