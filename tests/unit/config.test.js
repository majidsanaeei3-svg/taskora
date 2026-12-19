import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const configUrl = new URL('../../backend/src/config/index.js', import.meta.url).href;

function loadPort(port) {
  const env = { ...process.env, PORT: port };
  return execFileSync(process.execPath, ['--input-type=module', '-e', `const m = await import('${configUrl}'); console.log(m.config.port);`], {
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

test('default port is 3000', () => {
  assert.equal(loadPort(undefined), '3000');
});

test('valid PORT is parsed', () => {
  assert.equal(loadPort('8080'), '8080');
});

test('invalid PORT fails fast with a clear error', () => {
  for (const bad of ['abc', '0', '70000', '3000.5']) {
    assert.throws(() => loadPort(bad), /Invalid PORT value/, `expected rejection for ${bad}`);
  }
});
