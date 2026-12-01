const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'caulk-calculator.html'), 'utf8');

assert.match(html, /How do I measure linear feet for a caulk estimate\?/);
assert.match(html, /Measure each joint that will receive caulk from end to end, then add the lengths/);
assert.match(html, /For a rectangular window, add all four sides rather than using only its width or height/);
assert.match(html, /Subtract sections that will not be caulked, such as an open doorway or a trim joint you are leaving unsealed/);
console.log('caulk linear-foot measurement guidance verified');
