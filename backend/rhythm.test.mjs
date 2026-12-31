import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const run = input => spawnSync(process.execPath, ['rhythm.mjs'], {
  cwd: import.meta.dirname, encoding: 'utf8', input
});

test('standard input yields only aggregate metrics', () => {
  const result = run('{"typingData":[{"timestamp":10,"key":"secret"},{"timestamp":510}]}');
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), {speed: 120, consistency: 100, pattern: []});
  assert.equal(result.stderr, '');
});

test('invalid payloads fail without echoing input', () => {
  for (const input of ['secret', '{}', '{"typingData":[{"timestamp":3},{"timestamp":2}]}',
    '{"typingData":[]}' + ' '.repeat(524288)]) {
    const result = run(input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Expected JSON/);
    assert.doesNotMatch(result.stderr, /secret/);
  }
});
