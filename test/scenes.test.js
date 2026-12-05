import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { FALL_DETECTED_TRIGGER, SENSOR_OFFLINE_TRIGGER } from '../src/monitor.js';
import { config, sensor, setup } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('refresh_sensors returns exactly the declared outputs', async () => {
  const { gladys, monitor } = setup([sensor({ fall: true }), sensor({ id: 'S2', online: false })]);
  const outputs = await SCENE_ACTIONS.refresh_sensors(gladys, { fields: {}, config, monitor });
  assert.deepEqual(outputs, { sensor_count: 2, fall_active: true, offline_count: 1 });
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('refresh_sensors fails when the cloud fails', async () => {
  const { gladys, client, monitor } = setup();
  client.listSensors = async () => {
    throw new Error('down');
  };
  await assert.rejects(
    SCENE_ACTIONS.refresh_sensors(gladys, { fields: {}, config, monitor }),
    /down/,
  );
});

test('trigger data only carries keys the triggers declare', async () => {
  const { gladys, client, monitor } = setup();
  await monitor.refresh(config);
  client.sensors = [sensor({ fall: true, online: false })];
  await monitor.refresh(config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [FALL_DETECTED_TRIGGER, SENSOR_OFFLINE_TRIGGER],
  );
  for (const event of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === event.key);
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    for (const key of Object.keys(event.data)) assert.ok(declared.includes(key), key);
  }
});
