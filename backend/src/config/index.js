/**
 * Central runtime configuration. All values come from environment variables
 * and fall back to safe development defaults. Secrets are never hard-coded.
 */
const env = process.env;

function parsePort(raw) {
  const port = raw === undefined || raw === '' ? 3000 : Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: "${raw}". Expected an integer from 1 to 65535.`);
  }
  return port;
}

export const config = Object.freeze({
  env: env.NODE_ENV || 'development',
  isProduction: (env.NODE_ENV || 'development') === 'production',
  port: parsePort(env.PORT),
  host: env.HOST || '0.0.0.0',
  appVersion: '2.0.0',
});
