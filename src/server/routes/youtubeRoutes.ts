import { Router, Request, Response, RequestHandler } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  fetchWithTimeout,
  getErrorMessage,
  validateSafeExternalUrlAsync,
} from '../securityMiddleware';
import { validateBase64Image, validateBase64Video } from '../mediaValidator';
import type { StudioCreditLedger } from '../creditLedger';

const YOUTUBE_UPLOAD_ALLOWED_HOSTS = ['www.googleapis.com', 'upload.googleapis.com'] as const;

export interface YouTubeRouterDeps {
  ai: GoogleGenAI;
  hasApiKey: boolean;
  authMiddleware: RequestHandler;
  aiRateLimiter: RequestHandler;
  creditLedger: StudioCreditLedger;
}

export function createYouTubeRouter(deps: YouTubeRouterDeps): Router {
  const { ai, hasApiKey, authMiddleware, aiRateLimiter, creditLedger } = deps;
  const router = Router();

  // 1. Gemini 4 Hydrogen YouTube Metadata Generator (1 credit)
  router.post(
    '/api/youtube/generate-metadata',
    authMiddleware,
    aiRateLimiter,
    creditLedger.middleware(1),
    async (req: Request, res: Response) => {
      const {
        title = '',
        prompt = '',
        imageBase64,
        tone = 'viral',
        format = 'shorts',
      } = req.body as {
        title?: unknown;
        prompt?: unknown;
        imageBase64?: unknown;
        tone?: unknown;
        format?: unknown;
      };
      const safeTitle = typeof title === 'string' ? title.slice(0, 120).trim() : '';
      const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 500).trim() : '';
      const safeTone = typeof tone === 'string' ? tone.slice(0, 40).trim() : 'viral';
      const safeFormat = format === 'standard' ? 'standard' : 'shorts';

      let validatedImage: { mimeType: string; base64Data: string } | null = null;
      if (typeof imageBase64 === 'string' && imageBase64.trim().length > 0 && !imageBase64.includes('image/svg+xml')) {
        const check = validateBase64Image(imageBase64, 10 * 1024 * 1024);
        if (!check.valid || !check.mimeType || !check.base64Data) {
          return res.status(400).json({ error: check.reason || 'Invalid preview image payload.' });
        }
        validatedImage = { mimeType: check.mimeType, base64Data: check.base64Data };
      }

      const fallbackData = {
        title: safeTitle ? `${safeTitle.slice(0, 60)} 🔥 (Wait For The End!)` : 'When The AI Goes Too Far... 💀',
        description: `Watch what happens when visual AI and internet humor collide!\n\nCreated with MemeForge AI Studio.\n\nChapters:\n0:00 The Setup\n0:06 The Twist\n0:15 Finale\n\n#Shorts #Meme #AI #Comedy #Viral`,
        tags: ['meme', 'ai meme', 'viral shorts', 'comedy', 'funny', 'trending', 'humor'],
        categoryId: '23',
        viralityScore: 95,
        predictedCtr: '12.8% - 17.2%',
        hookAnalysis: 'High curiosity gap in title with strong opening visual contrast for short-form retention.',
      };

      if (!hasApiKey) {
        return res.json({
          success: true,
          simulated: true,
          status: 'simulated',
          metadata: fallbackData,
          modelUsed: 'gemini-4-hydrogen (offline-preview)',
        });
      }

      try {
        const promptText = `
You are a top-tier YouTube viral strategist.
Analyze this video concept and produce JSON metadata:
- Working title: "${safeTitle || safePrompt || 'Viral Meme Video'}"
- Visual context: "${safePrompt}"
- Format: ${safeFormat === 'shorts' ? 'YouTube Shorts' : 'Standard YouTube Video'}
- Tone: ${safeTone}
`;

        const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
        if (validatedImage) {
          parts.push({
            inlineData: {
              mimeType: validatedImage.mimeType,
              data: validatedImage.base64Data,
            },
          });
        }
        parts.push({ text: promptText });

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction: 'You are an elite YouTube growth strategist and viral metadata specialist.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                categoryId: { type: Type.STRING },
                viralityScore: { type: Type.NUMBER },
                predictedCtr: { type: Type.STRING },
                hookAnalysis: { type: Type.STRING },
              },
              required: ['title', 'description', 'tags', 'categoryId'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        return res.json({
          success: true,
          simulated: false,
          status: 'completed',
          metadata: {
            title: parsed.title || fallbackData.title,
            description: parsed.description || fallbackData.description,
            tags: Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : fallbackData.tags,
            categoryId: parsed.categoryId || fallbackData.categoryId,
            viralityScore: parsed.viralityScore || 94,
            predictedCtr: parsed.predictedCtr || '12.4% - 16.0%',
            hookAnalysis: parsed.hookAnalysis || fallbackData.hookAnalysis,
          },
          modelUsed: 'gemini-4-hydrogen',
        });
      } catch (error: unknown) {
        console.error('YouTube Metadata Generation Error:', getErrorMessage(error, 'Metadata generation failed'));
        return res.json({
          success: true,
          simulated: true,
          status: 'simulated',
          metadata: fallbackData,
        });
      }
    }
  );

  // 2. YouTube Data API v3 Upload Endpoint (strict video magic-byte & DNS-checked redirect validation)
  router.post('/api/youtube/upload', aiRateLimiter, async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '';
    const {
      accessToken = tokenFromHeader,
      title,
      description,
      tags = [],
      categoryId = '23',
      privacyStatus = 'private',
      videoBase64,
    } = req.body as {
      accessToken?: unknown;
      title?: unknown;
      description?: unknown;
      tags?: unknown;
      categoryId?: unknown;
      privacyStatus?: unknown;
      videoBase64?: unknown;
    };

    const safeTitle = typeof title === 'string' ? title.slice(0, 100).trim() : '';
    if (!safeTitle) {
      return res.status(400).json({ error: 'Video title is required' });
    }

    const safeDescription = typeof description === 'string' ? description.slice(0, 5000) : 'Created with MemeForge AI Studio';
    const safeTags = Array.isArray(tags) ? tags.map((t) => String(t).slice(0, 64)).slice(0, 30) : [];
    const safeCategoryId = typeof categoryId === 'string' && /^\d{1,4}$/.test(categoryId) ? categoryId : '23';
    const safePrivacy =
      privacyStatus === 'public' || privacyStatus === 'unlisted' ? privacyStatus : 'private';

    let videoBuffer: Buffer | null = null;
    let mimeType = 'video/mp4';

    if (videoBase64 !== undefined && videoBase64 !== null && videoBase64 !== '') {
      const videoCheck = validateBase64Video(videoBase64, 35 * 1024 * 1024);
      if (!videoCheck.valid || !videoCheck.buffer || !videoCheck.mimeType) {
        return res.status(400).json({
          error: videoCheck.reason || 'Invalid video payload. Upload a valid MP4, WebM, or QuickTime file.',
        });
      }
      videoBuffer = videoCheck.buffer;
      mimeType = videoCheck.mimeType;
    }

    const safeAccessToken = typeof accessToken === 'string' ? accessToken.trim() : '';
    if (safeAccessToken.length > 10) {
      try {
        const metadataPayload = {
          snippet: {
            title: safeTitle,
            description: safeDescription,
            tags: safeTags,
            categoryId: safeCategoryId,
          },
          status: {
            privacyStatus: safePrivacy,
            selfDeclaredMadeForKids: false,
          },
        };

        const initResponse = await fetchWithTimeout(
          'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${safeAccessToken}`,
              'Content-Type': 'application/json; charset=UTF-8',
              'X-Upload-Content-Type': mimeType,
              ...(videoBuffer ? { 'X-Upload-Content-Length': videoBuffer.length.toString() } : {}),
            },
            body: JSON.stringify(metadataPayload),
          },
          20_000
        );

        if (!initResponse.ok) {
          const errText = await initResponse.text();
          console.error('YouTube API Init Error:', initResponse.status, errText);
          return res.status(initResponse.status).json({
            error: `YouTube API rejected the upload session (HTTP ${initResponse.status}). Verify your Google OAuth token and quota.`,
            statusCode: initResponse.status,
          });
        }

        const locationUri = initResponse.headers.get('location');
        if (locationUri && videoBuffer) {
          const validatedLocation = await validateSafeExternalUrlAsync(locationUri, {
            allowedHosts: YOUTUBE_UPLOAD_ALLOWED_HOSTS,
          });
          if (!validatedLocation.valid || !validatedLocation.normalizedUrl) {
            return res.status(502).json({
              error: 'YouTube returned an invalid upload destination URL.',
            });
          }

          const uploadResponse = await fetchWithTimeout(
            validatedLocation.normalizedUrl,
            {
              method: 'PUT',
              headers: {
                'Content-Type': mimeType,
                'Content-Length': videoBuffer.length.toString(),
              },
              body: new Uint8Array(videoBuffer),
            },
            60_000
          );

          if (!uploadResponse.ok) {
            const uploadErr = await uploadResponse.text();
            console.error('YouTube Upload Chunk Error:', uploadResponse.status, uploadErr);
            return res.status(uploadResponse.status).json({
              error: `YouTube upload failed during media transfer (HTTP ${uploadResponse.status}).`,
            });
          }

          const uploadResult = (await uploadResponse.json()) as {
            id?: string;
            snippet?: { title?: string };
            status?: { privacyStatus?: string };
          };
          const videoId = uploadResult.id || '';
          return res.json({
            success: true,
            simulated: false,
            status: uploadResult.status?.privacyStatus || safePrivacy,
            videoId,
            watchUrl: `https://youtu.be/${videoId}`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`,
            title: uploadResult.snippet?.title || safeTitle,
          });
        }

        return res.json({
          success: true,
          simulated: false,
          status: 'queued',
          resumableSessionUri: locationUri,
          message: 'Resumable session initiated successfully',
        });
      } catch (apiError: unknown) {
        console.error('YouTube Upload Exception:', getErrorMessage(apiError, 'YouTube upload failed'));
        return res.status(500).json({ error: 'YouTube upload failed. Please try again.' });
      }
    }

    // Explicit simulated dry-run when no Google OAuth YouTube access token is supplied
    const mockVideoId = 'demo_' + Math.random().toString(36).substring(2, 11);
    return res.json({
      success: true,
      simulated: true,
      status: 'simulated',
      videoId: mockVideoId,
      watchUrl: null,
      embedUrl: null,
      title: safeTitle,
      privacyStatus: safePrivacy,
      note: 'Simulated YouTube upload dry-run (not published to YouTube). Provide a YouTube Data API OAuth access token for live publishing.',
    });
  });

  return router;
}
