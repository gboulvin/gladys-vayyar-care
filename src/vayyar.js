// Vayyar Care cloud client. The service has no public documentation: the
// routes and fields below are an ASSUMPTION, isolated in this file so a fix
// touches nothing else. Tests inject `fetchFn`; they never reach the network.
// Never log the token or the password.

const TIMEOUT_MS = 15_000;

const toBool = (value) => value === true || value === 1 || value === 'true';
const toPercent = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : null;
};

/** Turn a cloud record into the shape the rest of the code relies on. */
export function normalizeSensor(raw) {
  return {
    id: String(raw.id ?? raw.serial),
    name: String(raw.name || raw.room || `Vayyar ${raw.id ?? raw.serial}`),
    room: raw.room ? String(raw.room) : '',
    online: raw.online !== false,
    fall: toBool(raw.fall_detected ?? raw.fall),
    presence: toBool(raw.presence),
    battery: toPercent(raw.battery),
  };
}

export function createClient({ fetchFn = fetch } = {}) {
  let token = null;
  let tokenFor = '';

  async function request(config, path, { method = 'GET', body, auth = true } = {}) {
    const response = await fetchFn(`${config.api_url}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      const error = new Error(`Vayyar Care cloud answered HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  async function login(config) {
    const data = await request(config, '/auth/login', {
      method: 'POST',
      body: { email: config.email, password: config.password },
      auth: false,
    });
    token = data.token ?? data.access_token;
    if (!token) {
      throw new Error('Vayyar Care cloud returned no token');
    }
    tokenFor = `${config.api_url}|${config.email}|${config.password}`;
  }

  return {
    login,
    /** List the sensors of the account; logs in first, and once more if the token expired. */
    async listSensors(config) {
      if (!token || tokenFor !== `${config.api_url}|${config.email}|${config.password}`) {
        await login(config);
      }
      let data;
      try {
        data = await request(config, '/devices');
      } catch (err) {
        if (err.status !== 401) {
          throw err;
        }
        await login(config);
        data = await request(config, '/devices');
      }
      return (Array.isArray(data) ? data : (data.devices ?? [])).map(normalizeSensor);
    },
  };
}
