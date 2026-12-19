/**
 * Central runtime configuration. All values come from environment variables
 * and fall back to safe development defaults. Secrets are never hard-coded.
 */
const env = process.env;

export const config = Object.freeze({
  env: env.NODE_ENV || 'development',
  isProduction: (env.NODE_ENV || 'development') === 'production',
  port: Number.parseInt(env.PORT || '3000', 10),
  host: env.HOST || '0.0.0.0',
  appVersion: '2.0.0',
});
