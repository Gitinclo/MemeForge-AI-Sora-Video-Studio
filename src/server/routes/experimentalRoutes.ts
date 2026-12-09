import { Router, Request, Response, RequestHandler } from 'express';
import {
  fetchWithTimeout,
  getErrorMessage,
  validateSafeExternalUrlAsync,
} from '../securityMiddleware';
import type { StudioCreditLedger } from '../creditLedger';

const LOCAL_STUDIO_PREVIEW_PATH = '/icon.svg';

export interface ExperimentalRouterDeps {
  enabled: boolean;
  authMiddleware: RequestHandler;
  aiRateLimiter: RequestHandler;
  creditLedger: StudioCreditLedger;
}

export function createExperimentalRouter(deps: ExperimentalRouterDeps): Router {
  const { enabled, authMiddleware, aiRateLimiter, creditLedger } = deps;
  const router = Router();

  // Magic Hour video cluster migration endpoint (real upstream when MAGIC_HOUR_API_KEY is set;
  // explicitly labeled simulated preview otherwise)
  router.post(
    '/api/magic-hour/generate',
    authMiddleware,
    aiRateLimiter,
    creditLedger.middleware(2),
    async (req: Request, res: Response) => {
      try {
        const {
          prompt,
          resolution = '1080p',
          duration = 10,
          fps = 60,
          mode = 'text-to-video',
          sourceVideoUrl,
        } = req.body as {
          prompt?: unknown;
          resolution?: unknown;
          duration?: unknown;
          fps?: unknown;
          mode?: unknown;
          sourceVideoUrl?: unknown;
        };

        const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 500).trim() : 'Cinematic 8K video';
        const safeResolution = typeof resolution === 'string' ? resolution.slice(0, 24).trim() : '1080p';
        const safeDuration = Math.max(1, Math.min(360000, Number(duration) || 10));
        const safeFps = Math.max(12, Math.min(240, Number(fps) || 60));
        const safeMode = mode === 'video-to-video' ? 'video-to-video' : 'text-to-video';

        let validatedSourceUrl: string | undefined;
        if (safeMode === 'video-to-video') {
          const urlCheck = await validateSafeExternalUrlAsync(sourceVideoUrl);
          if (!urlCheck.valid || !urlCheck.normalizedUrl) {
            return res.status(400).json({
              error: urlCheck.reason || 'A valid public HTTPS sourceVideoUrl is required for video-to-video mode.',
            });
          }
          validatedSourceUrl = urlCheck.normalizedUrl;
        }

        const jobId = 'mh_' + Math.random().toString(36).substring(2, 10);
        const magicHourKey = process.env.MAGIC_HOUR_API_KEY;
        if (magicHourKey && !magicHourKey.includes('placeholder')) {
          try {
            const mhEndpoint =
              safeMode === 'video-to-video'
                ? 'https://api.magichour.ai/v1/video/video-to-video'
                : 'https://api.magichour.ai/v1/video/generate';

            const mhPayload =
              safeMode === 'video-to-video'
                ? { source_video_url: validatedSourceUrl, style_prompt: safePrompt, denoise_strength: 0.65 }
                : { prompt: safePrompt, resolution: safeResolution.toLowerCase(), duration_seconds: safeDuration, fps: safeFps };

            const mhRes = await fetchWithTimeout(
              mhEndpoint,
              {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${magicHourKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(mhPayload),
              },
              20_000
            );

            if (mhRes.ok) {
              const mhData = (await mhRes.json()) as Record<string, unknown>;
              return res.json({
                success: true,
                simulated: false,
                status: 'queued',
                migratedFrom: 'sora-2',
                engine: 'Magic Hour Production Cluster',
                ...mhData,
              });
            }
          } catch (externalErr: unknown) {
            console.warn(
              'Magic Hour upstream call failed, returning simulated preview:',
              getErrorMessage(externalErr, 'Upstream error')
            );
          }
        }

        return res.json({
          success: true,
          simulated: true,
          status: 'simulated',
          jobId,
          migratedFrom: 'sora-2',
          engine: 'Magic Hour Preview Simulator (No API Key Configured)',
          outputUrl: LOCAL_STUDIO_PREVIEW_PATH,
          specs: {
            prompt: safePrompt,
            resolution: safeResolution,
            durationSeconds: safeDuration,
            fps: safeFps,
            mode: safeMode,
          },
          webhookNotice:
            'Simulated preview response. Configure MAGIC_HOUR_API_KEY on the server for real cloud video rendering.',
        });
      } catch (err: unknown) {
        console.error('Magic Hour dispatch error:', getErrorMessage(err, 'Magic Hour dispatch failed'));
        return res.status(500).json({ error: 'Magic Hour dispatch failed. Please try again.' });
      }
    }
  );

  // Experimental Quantum telemetry simulator (gated by ENABLE_EXPERIMENTAL_ROUTES and explicitly marked simulated)
  router.post('/api/quantum/generate', authMiddleware, aiRateLimiter, (req: Request, res: Response) => {
    if (!enabled) {
      return res.status(404).json({
        error: 'Experimental quantum simulator route is disabled on this deployment. Set ENABLE_EXPERIMENTAL_ROUTES=true to enable preview endpoints.',
        code: 'EXPERIMENTAL_DISABLED',
      });
    }

    try {
      const {
        engine = 'q-dit-2060-ultra',
        temporalResolution = 'continuous-flow',
        spatialResolution = '8K-Master',
        odeSolver = 'dormand-prince-5',
        fps = 60,
        durationSeconds = 8,
        audioHarmonics = true,
        cameraChoreography = '6-Axis Spline',
      } = req.body as Record<string, unknown>;

      const safeFps = Math.max(1, Math.min(1000, Number(fps) || 60));
      const safeDuration = Math.max(1, Math.min(360000, Number(durationSeconds) || 8));
      const safeSpatial = typeof spatialResolution === 'string' ? spatialResolution : '8K-Master';

      const epochMs = Date.now();
      const is64Bit = epochMs > 0 && epochMs <= Number.MAX_SAFE_INTEGER;
      const jobId = `q2060_${epochMs}_${Math.random().toString(36).substring(2, 8)}`;

      const resMultipliers: Record<string, number> = {
        '4K-Spatial': 1.0,
        '8K-Master': 4.0,
        '16K-Omni': 16.0,
      };
      const mult = resMultipliers[safeSpatial] || 2.0;
      const tokenCount = Math.round(safeFps * safeDuration * 2048 * mult);

      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        jobId,
        timestampEpochMs: epochMs,
        isoTimestamp: new Date(epochMs).toISOString(),
        is64BitSafe: is64Bit,
        engine,
        spatialResolution: safeSpatial,
        temporalResolution,
        odeSolver,
        fps: safeFps,
        durationSeconds: safeDuration,
        cameraChoreography,
        telemetry: {
          totalSpacetimeTokens: tokenCount,
          qubitLatticeCoherence: 0.994,
          odeIntegrationSteps: odeSolver === 'dormand-prince-5' ? 45 : 30,
          temporalStabilityIndex: 99.8,
          qubitEntanglement: 99.2,
        },
        audioStems: audioHarmonics
          ? [
              'Sub-Bass Temporal Drone (24-bit/96kHz)',
              'Holographic Arpeggiator (Spatial Atmos)',
              'Acoustic Field Modulation',
            ]
          : [],
        previewUrl: LOCAL_STUDIO_PREVIEW_PATH,
        note: 'Simulated telemetry preview — not a rendered video output.',
      });
    } catch (err: unknown) {
      console.error('Quantum render error:', getErrorMessage(err, 'Quantum render dispatch failed'));
      return res.status(500).json({ error: 'Quantum render dispatch failed.' });
    }
  });

  return router;
}
