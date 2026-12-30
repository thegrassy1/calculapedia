const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

test('All calculator shopping buttons disclose the Amazon relationship', () => {
  const cwd = path.resolve(__dirname, '..');
  execFileSync(process.execPath, ['build.js'], {cwd, env:{...process.env, AMAZON_TAG:''}});
  const dir = path.join(cwd, 'dist');
  const statement = 'As an Amazon Associate I earn from qualifying purchases.';
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
  assert.ok(files.includes('index.html') && files.includes('concrete-calculator.html'));
  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.ok(html.includes('<div class="associate-statement">' + statement + '</div>'), file);
    if (!file.endsWith('-calculator.html') && !html.includes('www.amazon.com/')) continue;
    const buttons = [...html.matchAll(/<a class="buy" href="([^"]+)"[^>]*>/g)];
    assert.equal(buttons.length, 1, file);
    const [button, href] = buttons[0];
    const url = new URL(href.replaceAll('&amp;', '&'));
    assert.equal(url.origin, 'https://www.amazon.com', file);
    const query = url.searchParams.get('k');
    assert.ok(query && !query.endsWith(' supplies'), file);
    assert.ok(html.includes(button + 'Shop ' + query + ' on Amazon</a>'), file);
    assert.match(html, /class="buy-tip"><strong>Before you buy<\/strong> .{45,}/, file);
    assert.deepEqual(url.searchParams.getAll('tag'), ['calculapedia-20'], file);
    assert.ok(button.includes('rel="sponsored nofollow noopener"'), file);
    assert.ok(button.includes('aria-describedby="buy-disclosure"'), file);
    assert.ok(html.slice(0, buttons[0].index).trimEnd().endsWith(
      '<p class="buy-disclosure" id="buy-disclosure"><strong>Paid link to Amazon</strong> ' + statement + '</p>'
    ), file);
  }
});
