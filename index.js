// Entry point: SDK wiring only. Handlers are registered before connect().

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { isConfigured, normalizeConfig } from './src/config.js';
import { createMonitor } from './src/monitor.js';
import { createClient } from './src/vayyar.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const monitor = createMonitor(gladys, createClient());
let config = normalizeConfig();

const NOT_CONFIGURED = {
  en: 'Enter your Vayyar Care email and password.',
  fr: 'Saisissez votre e-mail et mot de passe Vayyar Care.',
  de: 'Gib deine Vayyar-Care-E-Mail und dein Passwort ein.',
  es: 'Introduce tu correo y contraseña de Vayyar Care.',
};

async function syncStatus() {
  if (!isConfigured(config)) {
    await gladys.setConnectionStatus(false, NOT_CONFIGURED);
    return;
  }
  try {
    await monitor.discover(config);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // The message never contains the credentials.
    logger.error('Vayyar Care cloud sync failed', err.message);
    await gladys.setConnectionStatus(false, {
      en: 'Cannot reach Vayyar Care: check your credentials.',
      fr: 'Vayyar Care injoignable : vérifiez vos identifiants.',
      de: 'Vayyar Care nicht erreichbar: Zugangsdaten prüfen.',
      es: 'No se puede acceder a Vayyar Care: revisa tus credenciales.',
    });
  }
  refreshWidgets(gladys);
}

gladys.onScanRequest(async () => {
  if (!isConfigured(config)) {
    throw new Error(NOT_CONFIGURED.en);
  }
  await monitor.discover(config);
});

// Sensors are read-only: no onSetValue.

gladys.onPoll(async () => {
  try {
    if (await monitor.pollIfDue(config)) {
      refreshWidgets(gladys);
    }
  } catch (err) {
    logger.error('Poll failed', err.message);
    await gladys.setConnectionStatus(false).catch(() => {});
    throw err;
  }
});

gladys.onAction('test_connection', async () => {
  const sensors = await monitor.refresh(config);
  return {
    en: `Connected: ${sensors.length} sensor(s) found.`,
    fr: `Connecté : ${sensors.length} capteur(s) trouvé(s).`,
    de: `Verbunden: ${sensors.length} Sensor(en) gefunden.`,
    es: `Conectado: ${sensors.length} sensor(es) encontrado(s).`,
  };
});

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, config, monitor }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, config, monitor }));
  gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, monitor }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  await syncStatus();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await syncStatus();
  } catch (err) {
    logger.error('Post-connection initialization failed', err.message);
  }
});

gladys.handleShutdown((signal) => logger.info(`Received ${signal} -> graceful shutdown`));

logger.info('Starting the Vayyar Care integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
