import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { STUDIO_VERSION } from './src/utils/studioHealth';
import {
  createRateLimiter,
  getErrorMessage,
  parseTrustProxySetting,
  securityHeadersMiddleware,
} from './src/server/securityMiddleware';
import {
  AuthenticatedStudioRequest,
  VerifiedTokenClaims,
  createStudioAuthMiddleware,
  resolveFirebaseProjectId,
} from './src/server/firebaseAuthMiddleware';
import { StudioCreditLedger } from './src/server/creditLedger';
import { createDiagnosticsRouter } from './src/server/routes/diagnosticsRoutes';
import { createAiRouter } from './src/server/routes/aiRoutes';
import { createYouTubeRouter } from './src/server/routes/youtubeRoutes';
import { createBillingRouter } from './src/server/routes/billingRoutes';
import { createExperimentalRouter } from './src/server/routes/experimentalRoutes';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cliArgs = process.argv.slice(2);
const portFlagIndex = cliArgs.indexOf('--port');
const hostFlagIndex = cliArgs.indexOf('--host');

const isProductionEnv = process.env.NODE_ENV === 'production';
const PORT = Number(
  (portFlagIndex !== -1 && cliArgs[portFlagIndex + 1]) ||
    process.env.DEFAULT_APP_PORT ||
    (isProductionEnv
      ? process.env.PORT || 3000
      : process.env.PORT && process.env.PORT !== '8080'
        ? process.env.PORT
        : 3000)
);

const HOST = (hostFlagIndex !== -1 && cliArgs[hostFlagIndex + 1]) || process.env.HOST || '0.0.0.0';

const apiKey = process.env.GEMINI_API_KEY || '';
const hasApiKey = Boolean(apiKey && !apiKey.includes('MY_GEMINI_API_KEY'));

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

export interface StudioAppOptions {
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  aiRateLimitMax?: number;
  requireAuthForAi?: boolean;
  experimentalRoutesEnabled?: boolean;
  trustProxy?: boolean | number | string;
  guestTrialCredits?: number;
  userStarterCredits?: number;
  tokenVerifier?: (token: string) => Promise<VerifiedTokenClaims>;
}

interface RawBodyCaptureRequest extends express.Request {
  rawBody?: string;
}

function captureWebhookRawBody(
  req: express.Request,
  _res: express.Response,
  buf: Buffer
): void {
  if (req.path === '/api/billing/webhook') {
    (req as RawBodyCaptureRequest).rawBody = buf.toString('utf-8');
  }
}

export function createStudioApp(options: StudioAppOptions = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', options.trustProxy ?? parseTrustProxySetting(process.env.TRUST_PROXY));
  app.use(securityHeadersMiddleware);

  // Scoped JSON body caps per route cost profile
  const defaultJsonParser = express.json({ limit: '2mb', verify: captureWebhookRawBody });
  const imageJsonParser = express.json({ limit: '15mb' });
  const videoJsonParser = express.json({ limit: '50mb' });
  const imageRoutes = new Set(['/api/magic-captions', '/api/youtube/generate-metadata']);

  app.use((req, res, next) => {
    if (req.path === '/api/youtube/upload') {
      videoJsonParser(req, res, next);
      return;
    }
    if (imageRoutes.has(req.path)) {
      imageJsonParser(req, res, next);
      return;
    }
    defaultJsonParser(req, res, next);
  });
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  const windowMs = options.rateLimitWindowMs ?? 60_000;
  const globalApiLimiter = createRateLimiter({
    windowMs,
    maxRequests: options.rateLimitMax ?? 120,
  });
  app.use('/api', globalApiLimiter);

  const requireAuthForAi =
    options.requireAuthForAi ?? process.env.REQUIRE_AUTH_FOR_AI === 'true';
  const experimentalRoutesEnabled =
    options.experimentalRoutesEnabled ?? process.env.ENABLE_EXPERIMENTAL_ROUTES !== 'false';

  const authMiddleware = createStudioAuthMiddleware({
    requireAuthForAi,
    projectId: resolveFirebaseProjectId(),
    tokenVerifier: options.tokenVerifier,
  });

  // Identity-aware AI rate limiter (verified user UID or Express-resolved IP)
  const aiRateLimiter = createRateLimiter({
    windowMs,
    maxRequests: options.aiRateLimitMax ?? 40,
    keyResolver: (req) => {
      const authReq = req as AuthenticatedStudioRequest;
      if (authReq.studioAuth?.authenticated && authReq.studioAuth.uid) {
        return `ai:user:${authReq.studioAuth.uid}`;
      }
      return `ai:ip:${req.ip || req.socket.remoteAddress || 'unknown'}`;
    },
  });

  const creditLedger = new StudioCreditLedger({
    guestTrialCredits:
      options.guestTrialCredits ?? Number(process.env.GUEST_TRIAL_CREDITS || 15),
    userStarterCredits:
      options.userStarterCredits ?? Number(process.env.USER_STARTER_CREDITS || 60),
  });

  app.use(
    createDiagnosticsRouter({
      hasApiKey,
      requireAuthForAi,
      experimentalRoutesEnabled,
    })
  );
  app.use(
    createAiRouter({
      ai,
      ttsAi,
      hasApiKey,
      authMiddleware,
      aiRateLimiter,
      creditLedger,
    })
  );
  app.use(
    createYouTubeRouter({
      ai,
      hasApiKey,
      authMiddleware,
      aiRateLimiter,
      creditLedger,
    })
  );
  app.use(
    createBillingRouter({
      authMiddleware,
      creditLedger,
    })
  );
  app.use(
    createExperimentalRouter({
      enabled: experimentalRoutesEnabled,
      authMiddleware,
      aiRateLimiter,
      creditLedger,
    })
  );

  // Return structured JSON 404 for unknown API paths instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: 'API endpoint not found.',
      code: 'API_NOT_FOUND',
    });
  });

  // Structured JSON error handler preventing stack traces or HTML responses on API failures
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (res.headersSent) {
        next(err);
        return;
      }

      const typedErr = err as { status?: number; statusCode?: number; type?: string };
      if (typedErr?.type === 'entity.too.large' || typedErr?.status === 413) {
        res.status(413).json({
          error: 'Request payload exceeds the maximum allowed size for this endpoint.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }

      if (err instanceof SyntaxError && (typedErr?.status === 400 || typedErr?.statusCode === 400)) {
        res.status(400).json({
          error: 'Malformed JSON request body.',
          code: 'INVALID_JSON',
        });
        return;
      }

      console.error(
        `Unhandled server error on ${req.method} ${req.path}:`,
        getErrorMessage(err, 'Internal server error')
      );
      if (req.path.startsWith('/api')) {
        res.status(500).json({
          error: 'Internal server error. Please try again.',
          code: 'INTERNAL_SERVER_ERROR',
        });
        return;
      }
      res.status(500).send('Internal server error.');
    }
  );

  return app;
}

export async function startServer() {
  try {
    const app = createStudioApp();
    if (process.env.NODE_ENV !== 'production') {
      const fs = await import('fs');
      const { createServer } = await import('vite');
      const vite = await createServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);

      app.use(async (req, res, next) => {
        if (req.method !== 'GET') return next();
        const url = req.originalUrl;
        try {
          const indexPath = path.resolve(__dirname, 'index.html');
          let template = fs.readFileSync(indexPath, 'utf-8');
          template = await vite.transformIndexHtml(url, template);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
        } catch (e: unknown) {
          if (e instanceof Error) {
            vite.ssrFixStacktrace(e);
          }
          next(e);
        }
      });
    } else {
      app.use(express.static(path.join(__dirname, 'dist')));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
      });
    }

    const server = app.listen(PORT, HOST, () => {
      console.log(`\n  MemeForge Studio v${STUDIO_VERSION} (Express 5 + Vite 8) ready\n`);
      console.log(`  ➜  Local:   http://localhost:${PORT}/`);
      console.log(`  ➜  Network: http://${HOST}:${PORT}/`);
    });

    const shutdown = (signal: string) => {
      console.log(`Received ${signal}; shutting down MemeForge Studio gracefully...`);
      server.close(() => {
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('SIGINT', () => shutdown('SIGINT'));

    server.on('error', (err: unknown) => {
      console.error('Server failed to start on port', PORT, getErrorMessage(err, 'Unknown server error'));
      process.exit(1);
    });
  } catch (error: unknown) {
    console.error('Failed to initialize server:', getErrorMessage(error, 'Initialization error'));
    process.exit(1);
  }
}

const isDirectEntry =
  typeof process.argv[1] === 'string' && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectEntry) {
  void startServer();
}
