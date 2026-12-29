'use strict';
/* Node tests for Vexel Elements: node tests/elements.test.js */
global.window = global;
global.document = { getElementById: () => null, addEventListener: () => {} };
require('../elements.js');
const X = global.VexelElements;
let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

ok('50+ elements', X.CATALOG.length >= 50);
const cats = {};
X.CATALOG.forEach(e => cats[e.cat] = (cats[e.cat] || 0) + 1);
['Shapes','Arrows','Stickers','Badges','Frames','Gradients','Icons']
  .forEach(c => ok('category ' + c + ' >=8', cats[c] >= 8));
ok('unique ids', new Set(X.CATALOG.map(e => e.id)).size === X.CATALOG.length);
ok('all have draw+tags', X.CATALOG.every(e => typeof e.draw === 'function' && e.tags && e.name));
ok('search arrow', X.search('arrow', 'All').length >= 8);
ok('search badge category', X.search('', 'Badges').every(e => e.cat === 'Badges'));
ok('search heart', X.search('heart', 'All').some(e => e.id === 'sticker-heart'));
ok('search no match', X.search('zzzznope', 'All').length === 0);
ok('byId', X.byId('badge-sale').name === 'SALE Burst');

/* every element draws without throwing on a mock canvas ctx */
function mockCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, { get(t, k) {
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
    if (k === 'measureText') return () => ({ width: 60 });
    if (typeof k === 'string') return t[k] !== undefined ? t[k] : () => {};
    return undefined;
  }, set(t, k, v) { t[k] = v; return true; } });
}
let drew = 0;
X.CATALOG.forEach(e => { try { X.draw(mockCtx(), e, 110); drew++; }
  catch (err) { console.log('DRAW FAIL', e.id, err.message); } });
ok('all elements draw', drew === X.CATALOG.length);

console.log(pass + ' passed, ' + fail + ' failed (' + X.CATALOG.length + ' elements)');
process.exit(fail ? 1 : 0);
