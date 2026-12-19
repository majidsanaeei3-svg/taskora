import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const FRONTEND_DIR = path.resolve(here, '../../frontend');

/**
 * Builds the Express application. Kept separate from server.js so that tests
 * can mount it on an ephemeral port without starting a listener.
 */
export function createApp({ frontendDir = FRONTEND_DIR } = {}) {
  const app = express();
  app.disable('x-powered-by');

  if (process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  app.use((req, res, next) => {
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()',
    );
    next();
  });

  app.get('/api/health', (req, res) => {
    res.set('Cache-Control', 'no-store').json({
      status: 'ok',
      service: 'taskora',
      version: config.appVersion,
    });
  });

  app.use('/api', (req, res) => {
    res.status(404).set('Cache-Control', 'no-store').json({ error: 'not_found' });
  });

  app.use(
    express.static(frontendDir, {
      index: 'index.html',
      dotfiles: 'ignore',
      maxAge: config.isProduction ? '1d' : 0,
      etag: true,
    }),
  );

  app.use((req, res) => {
    res.status(404).type('text/plain').send('Not found');
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[taskora] unhandled error:', err);
    res.status(500).set('Cache-Control', 'no-store').json({ error: 'internal_error' });
  });

  return app;
}
