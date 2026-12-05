import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALL_DETECTED_TRIGGER, SENSOR_OFFLINE_TRIGGER } from '../src/monitor.js';
import { normalizeConfig } from '../src/config.js';
import { config, sensor, setup } from './helpers.js';

test('refresh publishes states and transports', async () => {
  const { gladys, monitor } = setup();
  await monitor.refresh(config);
  assert.equal(gladys.fake.states.length, 3);
  assert.ok(monitor.lastRefresh);
});

test('refresh refuses a missing configuration', async () => {
  const { monitor } = setup();
  await assert.rejects(monitor.refresh(normalizeConfig()), /Missing/);
});

test('a fall fires one event per alert, not one per poll', async () => {
  const { gladys, client, monitor } = setup();
  await monitor.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'nothing on first sight');
  client.sensors = [sensor({ fall: true })];
  await monitor.refresh(config);
  await monitor.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, FALL_DETECTED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.room, 'Bedroom');
  client.sensors = [sensor()];
  await monitor.refresh(config);
  client.sensors = [sensor({ fall: true })];
  await monitor.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 2, 'a new alert fires again');
});

test('going offline fires sensor_offline once', async () => {
  const { gladys, client, monitor } = setup();
  await monitor.refresh(config);
  client.sensors = [sensor({ online: false })];
  await monitor.refresh(config);
  await monitor.refresh(config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [SENSOR_OFFLINE_TRIGGER],
  );
});

test('pollIfDue reads the cloud once per interval', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { monitor } = setup();
  assert.equal(await monitor.pollIfDue(config), true);
  assert.equal(await monitor.pollIfDue(config), false);
  t.mock.timers.tick(60_000);
  assert.equal(await monitor.pollIfDue(config), true);
});

test('discover publishes one device per sensor', async () => {
  const { gladys, monitor } = setup([sensor(), sensor({ id: 'S2' })]);
  await monitor.discover(config);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});
