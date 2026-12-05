// Shared state of the integration: reads the cloud, publishes the states, and
// fires the scene triggers on TRANSITIONS only (never one event per poll).

import { createLogger, DEVICE_TRANSPORTS } from '@gladysassistant/integration-sdk';
import { buildDiscoveredDevices, buildStates, buildTransportEntries } from './devices/index.js';
import { isConfigured } from './config.js';

const logger = createLogger({ name: 'monitor' });

export const FALL_DETECTED_TRIGGER = 'fall_detected';
export const SENSOR_OFFLINE_TRIGGER = 'sensor_offline';

export function createMonitor(gladys, client) {
  let sensors = [];
  let lastRefresh = null;
  const previous = new Map(); // sensor id -> { fall, online }

  async function fireTransitions(sensor) {
    const before = previous.get(sensor.id);
    previous.set(sensor.id, { fall: sensor.fall, online: sensor.online });
    // First sight of a sensor: a pre-existing alert is not a "new" event we can date.
    if (!before) {
      return;
    }
    const base = { device: gladys.externalIds('care-sensor', sensor.id).device, room: sensor.room };
    if (sensor.fall && !before.fall) {
      await gladys.publishSceneEvent(FALL_DETECTED_TRIGGER, base);
    }
    if (!sensor.online && before.online) {
      await gladys.publishSceneEvent(SENSOR_OFFLINE_TRIGGER, base);
    }
  }

  return {
    get sensors() {
      return sensors;
    },
    get lastRefresh() {
      return lastRefresh;
    },
    /** Read the cloud once. Throws when the cloud or the credentials fail. */
    async refresh(config) {
      if (!isConfigured(config)) {
        throw new Error('Missing email or password');
      }
      sensors = await client.listSensors(config);
      lastRefresh = new Date();
      await gladys.publishStates(sensors.flatMap((s) => buildStates(gladys, s)));
      if (sensors.length > 0) {
        await gladys.publishTransports(buildTransportEntries(gladys, sensors));
      }
      for (const sensor of sensors) {
        try {
          await fireTransitions(sensor);
        } catch (err) {
          logger.error('Scene event failed', err);
        }
      }
      return sensors;
    },
    /** Gladys polls each device: one cloud read serves them all within the interval. */
    async pollIfDue(config) {
      const tolerance = 30_000;
      if (
        lastRefresh &&
        Date.now() - lastRefresh.getTime() < config.poll_frequency * 1000 - tolerance
      ) {
        return false;
      }
      await this.refresh(config);
      return true;
    },
    /** Discovery: list the sensors of the account and publish them. */
    async discover(config) {
      await this.refresh(config);
      await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, sensors));
    },
    transportOf: (sensor) =>
      sensor.online ? DEVICE_TRANSPORTS.CLOUD : DEVICE_TRANSPORTS.UNREACHABLE,
  };
}
