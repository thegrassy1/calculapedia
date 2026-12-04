const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'concrete-calculator.html'), 'utf8');

assert.match(html, /Does this concrete calculator include the gravel base\?/);
assert.match(html, /No\. It estimates the concrete only; measure the base as a separate volume using its finished length, width, and specified depth\./);
assert.match(html, /<a href="\/gravel-calculator">gravel calculator<\/a>/);
assert.match(html, /Do not use the concrete slab thickness as the gravel-base depth; follow the project plan and local requirements for the base specification\./);

console.log('concrete gravel-base scope and planning link verified');
