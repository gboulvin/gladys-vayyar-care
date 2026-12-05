// Dashboard widget: state of the care sensors, with a refresh shortcut.

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';

export const CARE_STATUS_WIDGET = 'care_status';
const REFRESH_ACTION = 'refresh';

const T = {
  fall: { en: 'FALL DETECTED', fr: 'CHUTE DÉTECTÉE', de: 'STURZ ERKANNT', es: 'CAÍDA DETECTADA' },
  offline: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
  ok: { en: 'All good', fr: 'Tout va bien', de: 'Alles in Ordnung', es: 'Todo en orden' },
  none: {
    en: 'No sensor yet: configure your account.',
    fr: 'Aucun capteur : configurez votre compte.',
    de: 'Noch kein Sensor: Konto konfigurieren.',
    es: 'Aún no hay sensores: configura tu cuenta.',
  },
  refresh: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
  done: { en: 'Refreshed.', fr: 'Rafraîchi.', de: 'Aktualisiert.', es: 'Actualizado.' },
};

function statusOf(sensor) {
  if (sensor.fall) return { value: T.fall, color: WIDGET_COLORS.DANGER };
  if (!sensor.online) return { value: T.offline, color: WIDGET_COLORS.WARNING };
  return { value: T.ok, color: WIDGET_COLORS.SUCCESS };
}

export const WIDGETS = {
  [CARE_STATUS_WIDGET]: {
    async get(gladys, { monitor }) {
      const sensors = monitor.sensors.slice(0, 20);
      const components =
        sensors.length === 0
          ? [{ type: 'text', text: T.none }]
          : [
              {
                type: 'status',
                items: sensors.map((sensor) => ({
                  label: sensor.name,
                  icon: sensor.fall ? 'alert-triangle' : 'shield',
                  ...statusOf(sensor),
                })),
              },
            ];
      components.push({
        type: 'button',
        label: T.refresh,
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION, params: {} },
      });
      return { ttl_seconds: 60, components };
    },
    async action(gladys, { actionKey, monitor, config }) {
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await monitor.refresh(config);
      return T.done;
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
