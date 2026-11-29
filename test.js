// node test.js  -> prints "ok" or throws
const assert = require('assert');
const M = require('./core.js');

assert.strictEqual(M.fmt(450, 2), '4.5');
assert.strictEqual(M.fmt(300, 2), '3');
assert.strictEqual(M.fmt(5, 1), '0.5');
assert.strictEqual(M.carries(58, 67), 2);
assert.strictEqual(M.carries(12, 31), 0);

assert.ok(M.isRight('4,5', '4.5'));
assert.ok(!M.isRight('4.', '4'));
assert.ok(!M.isRight('', '0'));
assert.ok(M.isPrefix('4,', '4.52'));
assert.ok(!M.isPrefix('5', '4.52'));

// every generated answer is consistent and non-negative, for every preset
for (const k of Object.keys(M.PRESETS)) {
  const c = M.PRESETS[k];
  for (let i = 0; i < 2000; i++) {
    const q = M.nextQ(c), x = Number(q.x), y = Number(q.y), a = Number(q.ans);
    const exp = { '+': x + y, '-': x - y, '×': x * y, '÷': x / y }[q.op];
    assert.ok(Math.abs(exp - a) < 1e-9, k + ' ' + JSON.stringify(q));
    assert.ok(a >= 0);
  }
}

// focus is honoured
const d7 = M.drill('×7');
for (let i = 0; i < 200; i++) assert.ok(M.nextQ(d7).f === 7);
const c2 = M.drill('+c2');
for (let i = 0; i < 200; i++) assert.ok(M.nextQ(c2).tags.includes('+c2'));

// groups: a slow ×7 in the tables is the slowest group; old questions (no tags, no al) do not crash
const qs = [];
for (let f = 2; f <= 12; f++) for (let i = 0; i < 20; i++) qs.push({ op: '×', x: String(f), y: String(2 + i % 11), ms: f === 7 ? 4000 : 1500, slip: false });
qs.push({ op: '+', x: '58', y: '67', ms: 3000 });
const gs = M.groupStats(qs);
assert.strictEqual(gs[0].id, '×7');
assert.ok(gs[0].rel > 2 && gs.find(g => g.id === '×3').rel < 1);
// time that only follows each step's reference time is the same everywhere: every group close to 1
const big = [];
for (const k of ['classica', 'grandi', 'estese']) for (let i = 0; i < 3000; i++) {
  const q = M.nextQ(M.PRESETS[k]);
  big.push({ op: q.op, x: q.x, y: q.y, al: q.al, ms: M.STEPS.find(s => s.id === M.stepOf(q)).base });
}
assert.ok(M.groupStats(big).every(g => g.rel == null || Math.abs(g.rel - 1) < 1e-6));
// a whole-operation drill asks only that operation
for (let i = 0; i < 100; i++) assert.strictEqual(M.nextQ(M.drill('÷')).op, '÷');
// ladder: every step's drill produces only questions of that step, never the same question twice in a row
assert.strictEqual(M.testQueue().length, M.STEPS.length * 2);
for (const s of M.STEPS) { let p = null; for (let i = 0; i < 300; i++) { const q = M.nextQ(M.drill(s.id), null, p); assert.strictEqual(M.stepOf(q), s.id, s.id); assert.ok(!p || q.x + q.op + q.y !== p.x + p.op + p.y); p = q; } }
// every preset's questions land on a step with a skill
for (const k of Object.keys(M.PRESETS)) for (let i = 0; i < 300; i++) { const q = M.nextQ(M.PRESETS[k]); assert.ok(M.SKILLS.some(s => s.id === M.skillOf(q)), k + JSON.stringify(q) + M.skillOf(q)); }
// old saved questions (no step tag) get the step from their operands: 58+67 has 2 carries, 7×86 carries 4, 96÷8 is a table
assert.ok(M.tagsFor({ op: '+', x: '58', y: '67', tags: ['+', '+c2'] }).includes('+:2'));
assert.ok(M.tagsFor({ op: '×', x: '7', y: '86', tags: ['×', '×7'] }).includes('×:2'));
assert.strictEqual(M.stepOf({ op: '÷', x: '96', y: '8' }), '÷:t');
assert.strictEqual(M.stepOf({ op: '-', x: '15', y: '7' }), '-:f');
// estimate: same times -> that time with no spread; old questions weigh less; too few -> null
const now = Date.now(), day = 864e5;
const e1 = M.estimate([...Array(10)].map(() => ({ ms: 2000, s: now })), now);
assert.ok(Math.abs(e1.ms - 2000) < 1e-6 && Math.abs(e1.hi - e1.lo) < 1e-6);
const e2 = M.estimate([...Array(10)].map(() => ({ ms: 4000, s: now - 70 * day })).concat([...Array(10)].map(() => ({ ms: 1000, s: now }))), now);
assert.ok(e2.ms < 1100, e2.ms);
assert.strictEqual(M.estimate([{ ms: 1, s: now }], now).ms, null);
// levels: tables at 1 s = Intermedio (base 1000 × 1.125), at 0.5 s = Pro, at 3 s = below Principiante
assert.strictEqual(M.levelOf(1000, 1000), 1);
assert.strictEqual(M.levelOf(500, 1000), 3);
assert.strictEqual(M.levelOf(3000, 1000), -1);
// carry tags for 1-digit x 2-digit: 7×86 (7×6=42 -> carry 4), 3×21 (no carry), tables tagged by factor
const r2 = M.drill('×r2');
for (let i = 0; i < 200; i++) { const q = M.nextQ(r2); assert.ok(Math.floor(Number(q.x) * (Number(q.y) % 10) / 10) >= 4, q.x + 'x' + q.y); }
const r0d = M.drill('÷r0');
for (let i = 0; i < 100; i++) { const q = M.nextQ(r0d); assert.strictEqual(q.op, '÷'); assert.ok(q.tags.includes('÷r0')); }
assert.ok(M.nextQ(M.PRESETS.tabelline).tags.some(t => /^[×÷]\d+$/.test(t)));
// typing: 1-4 digit integers, never twice in a row; stats compare with answers of the same length
{ let p = null; for (let i = 0; i < 500; i++) { const q = M.typingQ(null, p); assert.ok(/^(0|[1-9]\d{0,3})$/.test(q.x) && q.al === q.x.length && q.x !== (p && p.x)); p = q; } }
const ts = M.typingStats([...Array(10)].map(() => ({ al: 2, ms: 500, s: now })), [...Array(10)].map(() => ({ al: 2, ms: 2000, s: now })), now);
assert.ok(Math.abs(ts[1].share - 0.25) < 1e-9 && ts[0].ms === null);
assert.strictEqual(M.modeKey({ typing: true }), '"battitura"');
// auto training: with no data, mostly the first step of each operation; a slow step weighs more than a fast one
{
  const q0 = M.autoQueue([], now, 300);
  assert.strictEqual(q0.length, 300);
  const first = q0.filter(q => ['×:t', '÷:t', '+:f', '-:f'].includes(M.stepOf(q))).length;
  assert.ok(first > 200, first);
  const mk = (x, y, ms) => [...Array(20)].map(() => ({ op: '×', x, y, ms, s: now }));
  const w = M.autoWeights(mk('7', '8', 600).concat(mk('7', '86', 9000), mk('3', '21', 900)), now); // tables fast, 7×86 (×:2) slow, 3×21 (×:0) fast
  const W = id => w.find(x => x.id === id).w;
  assert.ok(W('×:2') > W('×:0') && W('×:t') < 1, JSON.stringify(w.slice(0, 5)));
  assert.strictEqual(M.modeKey({ auto: true }), '"auto"');
}
console.log('ok');
