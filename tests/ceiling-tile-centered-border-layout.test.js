const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'ceiling-tile-calculator.html'), 'utf8');

assert.match(html, /How do I lay out a drop ceiling with equal border tiles\?/);
assert.match(html, /A 15 ft × 10 ft room using 2×2 tiles has 7\.5 tile spaces across its 15-foot width/);
assert.match(html, /split the 1-foot remainder into two 6-inch border tiles/);
assert.match(html, /Calculate material from the full room area; this layout check is for planning cuts, not a replacement for the product installation instructions\./);
console.log('ceiling tile centered-border layout guidance verified');
