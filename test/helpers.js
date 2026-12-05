import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createMonitor } from '../src/monitor.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ email: 'a@b.c', password: 'pw' });

export const sensor = (overrides = {}) => ({
  id: 'S1',
  name: 'Bedroom',
  room: 'Bedroom',
  online: true,
  fall: false,
  presence: true,
  battery: 80,
  ...overrides,
});

/** A monitor over a fake Gladys and a client whose sensors the test sets. */
export function setup(initial = [sensor()]) {
  const gladys = createFakeGladys();
  const client = { sensors: initial, listSensors: async () => client.sensors };
  return { gladys, client, monitor: createMonitor(gladys, client) };
}
