const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('chain link fence calculator explains gate openings and terminal-post planning', () => {
  const root = path.join(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], { cwd: root, stdio: 'pipe' });
  const html = fs.readFileSync(path.join(root, 'dist', 'chain-link-fence-calculator.html'), 'utf8');

  assert.match(html, /Plan the gate opening before ordering fabric/);
  assert.match(html, /Subtract the clear gate width from the fence run/);
  assert.match(html, /Each gate uses two terminal posts/);
  assert.match(html, /Do not assume a 100 ft fabric roll can cover a 100 ft run with a gate/);
  assert.match(html, /href="\/post-hole-calculator"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/calculapedia\.com\/chain-link-fence-calculator">/);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
  assert.ok(schema['@graph'].some(item => item['@type'] === 'FAQPage'));
});
