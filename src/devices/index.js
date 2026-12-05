// One Gladys device per Vayyar sensor of the account. The external id is built
// from the sensor's cloud id (never its name): ids are forever.

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
  DEVICE_TRANSPORTS,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'care-sensor';
export const FEATURE = { FALL: 'fall', PRESENCE: 'presence', BATTERY: 'battery' };

export function buildDevice(gladys, sensor) {
  const ids = gladys.externalIds(DEVICE_TYPE, sensor.id);
  return {
    name: sensor.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Fall alert',
        external_id: ids.feature(FEATURE.FALL),
        category: DEVICE_FEATURE_CATEGORIES.RISK,
        type: DEVICE_FEATURE_TYPES.RISK.INTEGER,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Presence',
        external_id: ids.feature(FEATURE.PRESENCE),
        category: DEVICE_FEATURE_CATEGORIES.PRESENCE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Battery',
        external_id: ids.feature(FEATURE.BATTERY),
        category: DEVICE_FEATURE_CATEGORIES.BATTERY,
        type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

export const buildDiscoveredDevices = (gladys, sensors) =>
  sensors.map((sensor) => buildDevice(gladys, sensor));

/** Cloud-only service: a sensor is reachable through the cloud or not at all. */
export const buildTransportEntries = (gladys, sensors) =>
  sensors.map((sensor) => ({
    external_id: gladys.externalIds(DEVICE_TYPE, sensor.id).device,
    transport: sensor.online ? DEVICE_TRANSPORTS.CLOUD : DEVICE_TRANSPORTS.UNREACHABLE,
  }));

export function buildStates(gladys, sensor) {
  const ids = gladys.externalIds(DEVICE_TYPE, sensor.id);
  const states = [
    { device_feature_external_id: ids.feature(FEATURE.FALL), state: sensor.fall ? 1 : 0 },
    { device_feature_external_id: ids.feature(FEATURE.PRESENCE), state: sensor.presence ? 1 : 0 },
  ];
  if (sensor.battery !== null) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.BATTERY),
      state: sensor.battery,
    });
  }
  return states;
}
