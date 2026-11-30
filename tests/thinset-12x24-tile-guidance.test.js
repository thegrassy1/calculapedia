const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
const html = fs.readFileSync(path.join(root, 'dist', 'thinset-calculator.html'), 'utf8');

assert.match(html, /How much thinset do I need for 12×24 tile\?/);
assert.match(html, /Check the tile and mortar manufacturers&rsquo; trowel recommendation/);
assert.match(html, /1\/2-inch square-notch trowel/);
assert.match(html, /back-buttering/);
assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/thinset-calculator">/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
console.log('thinset 12x24 tile guidance, canonical, and FAQ schema verified');
