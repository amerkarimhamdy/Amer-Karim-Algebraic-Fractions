import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const A = require('../lib.js');

test('a quadratic factors into its whole roots', () => {
  const f = A.factor(1, 0, -4);
  assert.deepEqual(f.roots, [-2, 2]);
  assert.equal(f.discriminant, 16);
  assert.deepEqual(A.factor(2, -6, 4).roots, [1, 2]);
});

test('a fraction with nothing in common keeps both quadratics', () => {
  const r = A.simplify(1, 2, -3, 1, -1, -6);
  assert.equal(r.cancelled, false);
  assert.deepEqual(r.topRoots, [-3, 1]);
  assert.deepEqual(r.bottomRoots, [-2, 3]);
  assert.deepEqual(r.excluded, [-2, 3]);
  assert.equal(r.topText, '(x + 3)(x - 1)');
  assert.equal(r.bottomText, '(x + 2)(x - 3)');
});

test('a common factor cancels and its root stays excluded', () => {
  const r = A.simplify(1, 0, -9, 1, 2, -3);
  assert.equal(r.cancelled, true);
  assert.equal(r.cancelledRoot, -3);
  assert.deepEqual(r.excluded, [-3, 1]);
  assert.deepEqual(r.reducedTop, [3]);
  assert.deepEqual(r.reducedBottom, [1]);
  assert.equal(r.reducedText, '(x - 3) / (x - 1)');
});

test('the excluded values come from the original bottom, not the reduced one', () => {
  const r = A.simplify(1, 0, -9, 1, 2, -3);
  assert.ok(r.excluded.indexOf(-3) >= 0, 'the cancelled root is still excluded');
});

test('a negative root prints as a plus', () => {
  const r = A.simplify(1, 4, 4, 1, 0, -1);
  assert.equal(r.cancelled, false);
  assert.equal(r.topText, '(x + 2)(x + 2)');
});

test('the value of the fraction at a point', () => {
  const v = A.valueAt(1, 0, -9, 1, 2, -3, 4);
  assert.equal(v.value, 7 / 21);
  assert.equal(v.top, 7);
  assert.equal(v.bottom, 21);
});

test('a point that zeroes the bottom is refused', () => {
  assert.throws(() => A.valueAt(1, 0, -9, 1, 2, -3, 1), /المقام بيبقى صفر/);
  assert.throws(() => A.valueAt(1, 0, -9, 1, 2, -3, -3), /المقام بيبقى صفر/);
});

test('the factoring refusals carry their Arabic messages', () => {
  assert.throws(() => A.factor(0, 2, 1), /المعامل لازم يكون مختلف عن صفر/);
  assert.throws(() => A.factor(1, 0, 1), /المميز سالب/);
  assert.throws(() => A.factor(2, -5, 3), /الجذور مش أعداد صحيحة/);
  assert.throws(() => A.factor(1, 'x', 1), /قيمة غير صالحة/);
  assert.throws(() => A.valueAt(1, 0, 1, 1, 0, -4, 'x'), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.AlgFrac.simplify, 'function');
  assert.equal(sandbox.AlgFrac.factor(1, 0, -9).roots.join(','), '-3,3');
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not factor anything itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /AlgFrac\.simplify/);
  assert.match(page, /AlgFrac\.valueAt/);
  assert.doesNotMatch(page, /Math\.sqrt/);
});
