// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const AQL = require('../js/aql.js');

const p = (lot, lvl, aql) => { const r = AQL.plan(lot, lvl, aql); return [r.letter, r.n, r.ac, r.re]; };

test('code letters (Table 1)', () => {
  assert.strictEqual(AQL.codeLetter(1000, 'II'), 'J');
  assert.strictEqual(AQL.codeLetter(500, 'II'), 'H');
  assert.strictEqual(AQL.codeLetter(501, 'II'), 'J');
  assert.strictEqual(AQL.codeLetter(150, 'II'), 'F');
  assert.strictEqual(AQL.codeLetter(3201, 'II'), 'L');
  assert.strictEqual(AQL.codeLetter(1000, 'I'), 'G');
  assert.strictEqual(AQL.codeLetter(1000, 'III'), 'K');
  assert.strictEqual(AQL.codeLetter(1000, 'S-4'), 'F');
  assert.strictEqual(AQL.codeLetter(600000, 'III'), 'R');
});

test('Table 2-A known plans', () => {
  assert.deepStrictEqual(p(1000, 'II', 2.5), ['J', 80, 5, 6]);
  assert.deepStrictEqual(p(1000, 'II', 4.0), ['J', 80, 7, 8]);
  assert.deepStrictEqual(p(1000, 'II', 1.5), ['J', 80, 3, 4]);
  assert.deepStrictEqual(p(1000, 'II', 0.65), ['J', 80, 1, 2]);
  assert.deepStrictEqual(p(500, 'II', 2.5), ['H', 50, 3, 4]);
  assert.deepStrictEqual(p(500, 'II', 4.0), ['H', 50, 5, 6]);
  assert.deepStrictEqual(p(150, 'II', 2.5), ['F', 20, 1, 2]);
  assert.deepStrictEqual(p(150, 'II', 4.0), ['F', 20, 2, 3]);
  assert.deepStrictEqual(p(3201, 'II', 2.5), ['L', 200, 10, 11]);
  assert.deepStrictEqual(p(10000, 'II', 1.0), ['L', 200, 5, 6]);
  // M (315) at AQL 10 -> up arrows -> K (125) Ac21
  assert.deepStrictEqual(p(35000, 'II', 10), ['K', 125, 21, 22]);
});

test('arrows', () => {
  // D (8) at AQL 1.0 -> down arrow -> E (13) Ac0
  assert.deepStrictEqual(p(100, 'I', 1.0), ['E', 13, 0, 1]);
  // F (20) at AQL 1.0 -> up arrow -> E (13) Ac0
  assert.deepStrictEqual(p(150, 'II', 1.0), ['E', 13, 0, 1]);
  // G (32) at AQL 1.0 -> down arrow -> H (50) Ac1
  assert.deepStrictEqual(p(250, 'II', 1.0), ['H', 50, 1, 2]);
});

test('100% inspection when sample exceeds lot', () => {
  const r = AQL.plan(10, 'II', 0.65); // B row -> arrow down to G(32) > lot 10
  assert.strictEqual(r.full, true);
  assert.strictEqual(r.n, 10);
});

test('inspection plan and judgement', () => {
  const plan = AQL.inspectionPlan(1000, 'II', { critical: 0, major: 2.5, minor: 4.0 });
  assert.strictEqual(plan.sampleSize, 80);
  assert.strictEqual(plan.critical.ac, 0);
  assert.strictEqual(AQL.judge(plan, { critical: 0, major: 5, minor: 7 }).result, 'pass');
  assert.strictEqual(AQL.judge(plan, { critical: 0, major: 6, minor: 0 }).result, 'fail');
  assert.strictEqual(AQL.judge(plan, { critical: 1, major: 0, minor: 0 }).result, 'fail');
});
