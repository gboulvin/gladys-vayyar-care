import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient, normalizeSensor } from '../src/vayyar.js';
import { config } from './helpers.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('normalizeSensor tolerates variants and missing values', () => {
  const s = normalizeSensor({ serial: 7, room: 'Hall', fall_detected: 'true', battery: 140 });
  assert.deepEqual(s, {
    id: '7',
    name: 'Hall',
    room: 'Hall',
    online: true,
    fall: true,
    presence: false,
    battery: 100,
  });
  assert.equal(normalizeSensor({ id: 1, battery: 'x' }).battery, null);
});

test('listSensors logs in once, then reuses the token', async () => {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push([url, init.headers.Authorization]);
    return url.endsWith('/auth/login') ? json({ token: 'T' }) : json({ devices: [{ id: 'a' }] });
  };
  const client = createClient({ fetchFn });
  await client.listSensors(config);
  await client.listSensors(config);
  assert.equal(calls.filter(([u]) => u.endsWith('/auth/login')).length, 1);
  assert.equal(calls.at(-1)[1], 'Bearer T');
});

test('an expired token is renewed once', async () => {
  let devices = 0;
  const fetchFn = async (url) => {
    if (url.endsWith('/auth/login')) return json({ token: 'T' });
    devices += 1;
    return devices === 1 ? json({}, 401) : json([{ id: 'a' }]);
  };
  const list = await createClient({ fetchFn }).listSensors(config);
  assert.equal(list.length, 1);
});

test('bad credentials fail without leaking the password', async () => {
  const client = createClient({ fetchFn: async () => json({}, 403) });
  await assert.rejects(client.listSensors(config), (err) => {
    assert.equal(err.status, 403);
    assert.ok(!err.message.includes(config.password));
    return true;
  });
});
