// Configuration filled in by the user from the manifest `config_schema`.
// DEFAULT_CONFIG mirrors the manifest defaults (checked by test/manifest.test.js).

export const DEFAULT_API_URL = 'https://api.vayyarhome.com';

export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // Assumption: the base URL of the Vayyar cloud API. It is configurable so a
  // wrong guess never blocks a user (see docs).
  api_url: DEFAULT_API_URL,
  // Seconds between two cloud reads. Gladys polls at most once a minute.
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    api_url: String(raw.api_url || DEFAULT_API_URL).replace(/\/+$/, ''),
    poll_frequency: Number.isFinite(frequency) ? Math.max(60, frequency) : 60,
  };
}

export const isConfigured = (config) => Boolean(config.email && config.password);
