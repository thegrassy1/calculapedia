const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
require('node:child_process').execFileSync(process.execPath, ['build.js'], {cwd:root});
const read = file => fs.readFileSync(path.join(root,'dist',file),'utf8');
function render(slug, values = {}) {
  const html = read(slug+'.html');
  const elements = {};
  for (const m of html.matchAll(/<input [^>]*id="([^"]+)"[^>]*value="([^"]*)"/g)) {
    const value = values[m[1]] ?? m[2];
    elements[m[1]] = {value:String(value),valueAsNumber:Number(value)};
  }
  const document = {
    getElementById:id => elements[id] ||= {addEventListener(){}},
    querySelectorAll:()=>[], querySelector:()=>null
  };
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInNewContext(m[1],{document});
  return id => elements[id].textContent;
}

test('Deck mud volume, alternate yields and invalid denominator',()=>{
  const result = render('deck-mud-calculator',{price:9.25});
  assert.equal(result('main'),'11 bags');
  assert.equal(result('grossVolume'),'6.875 cu ft');
  assert.equal(result('orderCost'),'$101.75');
  assert.equal(render('deck-mud-calculator',{yieldFt:0.5})('main'),'14 bags');
  assert.equal(render('deck-mud-calculator',{yieldFt:0})('main'),'Check dimensions and yield');
});
test('Repointing converts two inch dimensions and rounds only once',()=>{
  assert.equal(render('pointing-calculator')('main'),'1 bag');
  assert.equal(render('pointing-calculator',{depth:1.5})('main'),'2 bags');
  assert.equal(render('pointing-calculator',{run:144,width:1,depth:1,allowance:0})('main'),'2 bags');
});
test('Supplier worksheet accounts for pack sizes, fees, minimums and ties',()=>{
  const result=values=>render('supplier-comparison',values)('difference');
  assert.equal(result({}),'Supplier B costs $13.00 less.');
  assert.equal(result({minimumB:11}),'Supplier A costs $19.00 less.');
  assert.equal(result({feesA:12}),'The two totals are equal.');
  assert.equal(result({sizeB:0}),'Complete both quotes to compare.');
  assert.equal(result({minimumA:1.1}),'Complete both quotes to compare.');
  assert.doesNotMatch(read('supplier-comparison.html'),/localStorage|sendBeacon|fetch\(|<form/);
});
test('Canonical pages match the sitemap, embeds stay out and commercial links use the public mailbox',()=>{
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const files=fs.readdirSync(path.join(root,'dist')).filter(f=>f.endsWith('.html'));
  assert.equal(new Set(urls).size,files.length);
  const destinations=new Set();
  for(const file of files){
    const html=read(file);
    const url='https://calculapedia.com/'+(file==='index.html'?'':file.slice(0,-5));
    assert.ok(urls.includes(url),url);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),file);
    assert.doesNotMatch(html, /content="noindex"/);
    for(const m of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)){
      const dest = new URL(m[1],url).pathname;
      assert.ok(urls.includes('https://calculapedia.com'+dest),dest);
      destinations.add('https://calculapedia.com'+dest);
    }
    if(file.endsWith('-calculator.html')) assert.match(read('embed/'+file),/content="noindex"/);
  }
  assert.deepEqual(new Set(urls),destinations);
  const contacts = [...read('business.html').matchAll(/mailto:([^?"]+)\?subject=([^"]+)/g)];
  assert.equal(contacts.length,2);
  assert.equal(new Set(contacts.map(m=>m[2])).size,2);
  for(const m of contacts) assert.ok(read('contact.html').includes('mailto:'+m[1]));
});
