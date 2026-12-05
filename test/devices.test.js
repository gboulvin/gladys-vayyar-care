import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  buildStates,
  buildTransportEntries,
} from '../src/devices/index.js';
import { sensor } from './helpers.js';

const gladys = createFakeGladys();

test('Gladys accepts the discovery payload, one device per sensor', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(
    buildDiscoveredDevices(fresh, [sensor(), sensor({ id: 'S2', name: 'Kitchen' })]),
  );
  assert.equal(fresh.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, [sensor()])) {
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max), f.name);
      assert.ok(f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('the external id comes from the cloud id, not from the name', () => {
  const a = buildDiscoveredDevices(gladys, [sensor({ name: 'A' })])[0].external_id;
  const b = buildDiscoveredDevices(gladys, [sensor({ name: 'B' })])[0].external_id;
  assert.equal(a, b);
});

test('states cover fall and presence, and battery only when known', () => {
  assert.equal(
    buildStates(gladys, sensor({ fall: true })).find((s) =>
      /fall/.test(s.device_feature_external_id),
    ).state,
    1,
  );
  assert.equal(buildStates(gladys, sensor()).length, 3);
  assert.equal(buildStates(gladys, sensor({ battery: null })).length, 2);
});

test('transport entries are cloud, or unreachable when offline', () => {
  const [on, off] = buildTransportEntries(gladys, [sensor(), sensor({ id: 'S2', online: false })]);
  assert.equal(on.transport, 'cloud');
  assert.equal(off.transport, 'unreachable');
});
