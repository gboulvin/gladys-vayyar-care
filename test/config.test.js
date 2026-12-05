import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, isConfigured } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims, coerces and bounds the user values', () => {
  const config = normalizeConfig({
    email: ' a@b.c ',
    password: 'pw',
    api_url: 'https://x.test///',
    poll_frequency: '10',
  });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.api_url, 'https://x.test');
  assert.equal(config.poll_frequency, 60, 'never below one minute');
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
});

test('isConfigured needs both email and password', () => {
  assert.equal(isConfigured(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(isConfigured(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});
