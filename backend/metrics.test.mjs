import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTypingPattern as analyze } from './src/services/analysisService.ts';

const sample = (...times) => times.map(timestamp => ({ timestamp, key: 'private' }));

test('counts intervals and omits typed content', async () => {
  assert.deepEqual(await analyze(sample(100, 300, 500)), {
    speed: 300, consistency: 100, pattern: []
  });
});

test('no measurable duration', async () => {
  for (const data of [[], sample(0), sample(9, 9)]) {
    assert.deepEqual(await analyze(data), { speed: 0, consistency: 0, pattern: [] });
  }
});

test('flags a two-second pause once', async () => {
  assert.deepEqual(await analyze(sample(0, 1000, 3000)), {
    speed: 40, consistency: 75, pattern: ['pause-2s']
  });
  assert.deepEqual((await analyze(sample(0, 1999))).pattern, []);
  assert.deepEqual((await analyze(sample(0, 2000, 4000))).pattern, ['pause-2s']);
});

test('rejects malformed, oversized and reversed input', async () => {
  for (const data of [null, {}, [null], sample(-1), sample(2, 1), sample('1'),
    sample(NaN), sample(Infinity), sample(1.5), Array(10001).fill({ timestamp: 0 })]) {
    await assert.rejects(analyze(data), TypeError);
  }
});
