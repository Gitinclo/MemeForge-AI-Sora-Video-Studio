import { Router, Request, Response, RequestHandler } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ANIMATION_STYLES,
  AnimationStyleId,
  AspectRatioId,
  CameraMotionId,
  VALID_CAMERA_MOTIONS,
  VALID_MOTIFS,
  VisualMotifId,
  compilePromptToStoryboard,
  getStylePalette,
  recalculateProjectDuration,
} from '../../utils/textToAnimationEngine';
import { getErrorMessage, sanitizeGeneratedSvg } from '../securityMiddleware';
import { validateBase64Image } from '../mediaValidator';
import type { StudioCreditLedger } from '../creditLedger';

const ALLOWED_TTS_VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;

interface MagicCaptionRequest {
  imageBase64?: unknown;
  templateName?: unknown;
  tone?: unknown;
  topic?: unknown;
}

interface ChatDirectorMessage {
  isUser?: boolean;
  text?: string;
}

interface DirectorAgentResponse {
  role?: string;
  agentName?: string;
  content?: string;
  suggestedAction?: {
    type?: string;
    description?: string;
    params?: Record<string, unknown>;
  };
}

export interface AiRouterDeps {
  ai: GoogleGenAI;
  ttsAi: GoogleGenAI;
  hasApiKey: boolean;
  authMiddleware: RequestHandler;
  aiRateLimiter: RequestHandler;
  creditLedger: StudioCreditLedger;
}

function getFallbackCaptions(safeTone: string) {
  const presets: Record<
    string,
    Array<{ topText: string; bottomText: string; singleLine: string; vibe: string; category: string }>
  > = {
    sarcastic: [
      { topText: 'Me pretending I understood the assignment', bottomText: 'Five minutes before the deadline', singleLine: 'Me pretending I understood the assignment five minutes before the deadline', vibe: 'Peak Procrastination', category: 'Relatable Pain' },
      { topText: 'Another meeting that could have been', bottomText: 'A two-sentence email that nobody read', singleLine: 'Another meeting that could have been a two-sentence email', vibe: 'Corporate Reality', category: 'Work Life' },
      { topText: 'Says "I will sleep early tonight"', bottomText: '3:47 AM: Watching a tutorial on building a medieval hut', singleLine: '3:47 AM: Watching tutorials on how to build a mud hut', vibe: 'Sleep Deprived', category: 'Night Owl' },
      { topText: 'My code working on localhost', bottomText: 'Production server immediately catching fire', singleLine: 'It worked on my machine though', vibe: 'Dev Panic', category: 'Tech Humor' },
      { topText: 'Buying gym clothes for motivation', bottomText: 'Using them exclusively as luxury pajamas', singleLine: 'Buying gym clothes strictly as couch loungewear', vibe: 'Zero Regrets', category: 'Lifestyle' },
    ],
    gen_z: [
      { topText: 'Bro really thought he was the main character', bottomText: 'Bro was not even an NPC in the background', singleLine: 'Bro thought he was him but he was not him', vibe: 'Main Character Check', category: 'Gen Z' },
      { topText: 'My remaining 2 brain cells', bottomText: 'Deciding whether to lock in or crash out', singleLine: 'Remaining 2 brain cells deciding whether to lock in or crash out', vibe: 'Lock In', category: 'Brainrot' },
      { topText: 'Checking my bank account after saying', bottomText: '"It\'s just a tiny treat, I deserve it"', singleLine: 'Financial ruin but make it an aesthetic little treat', vibe: 'Girl Math / Boy Math', category: 'Finance' },
      { topText: 'When the caffeine hits', bottomText: 'And your anxiety gets hardware accelerated', singleLine: 'Caffeine just upgraded my anxiety to 120 FPS', vibe: 'Overclocked Panic', category: 'Vibes' },
      { topText: 'Me acting shocked by the consequences', bottomText: 'Of the exact actions I consciously chose to do', singleLine: 'Shocked by the exact consequences of my own actions', vibe: 'No Cap', category: 'Self Aware' },
    ],
    tech_dev: [
      { topText: 'Deleting 50 lines of unused code', bottomText: 'Suddenly the database schema vanishes into thin air', singleLine: 'Load-bearing console.log(e) in production', vibe: 'Senior Engineer', category: 'Coding' },
      { topText: 'Reading documentation for 2 hours', bottomText: 'Copying a random StackOverflow comment with 1 upvote', singleLine: 'Documentation: 0 | Random forum post: 1', vibe: 'Desperate Fix', category: 'Engineering' },
      { topText: 'AI will take our jobs!', bottomText: 'The AI trying to center a div: 404', singleLine: 'AI trying to center a div inside a flexbox', vibe: 'Frontend Truth', category: 'Tech' },
      { topText: 'Git push --force origin main on a Friday', bottomText: 'Closing laptop and moving to another state', singleLine: 'Pushed to main on Friday at 4:59 PM and turned off notifications', vibe: 'Chaos Agent', category: 'DevOps' },
      { topText: 'Client: "It should take only 5 minutes"', bottomText: 'Narrator: It required rewriting the TCP/IP protocol', singleLine: 'Client: "Can you just make this small quick change?"', vibe: 'Scope Creep', category: 'Freelance' },
    ],
    wholesome: [
      { topText: 'Seeing my dog waiting by the door', bottomText: 'Like I just returned from a 5-year heroic war', singleLine: 'My dog greeting me like I saved the entire galaxy', vibe: 'Pure Joy', category: 'Pets' },
      { topText: 'When someone remembers', bottomText: 'That tiny favorite snack you casually mentioned once', singleLine: 'When they remember the small random thing you love', vibe: 'Heartwarming', category: 'Friendship' },
      { topText: 'My grandmother believing in my dreams', bottomText: 'Even though she thinks my job is "working the Wi-Fi"', singleLine: 'Grandma cheering for my job: "He does the internet!"', vibe: 'Family Love', category: 'Wholesome' },
      { topText: 'Finally fixing that annoying bug', bottomText: 'And walking around the house like the world champion', singleLine: 'That victory lap around the kitchen after solving a problem', vibe: 'Winning', category: 'Achievement' },
      { topText: 'Waking up naturally on a Saturday morning', bottomText: 'Realizing you have zero obligations for 48 hours', singleLine: 'Waking up on Saturday with zero alarms set', vibe: 'Peace', category: 'Weekend' },
    ],
  };

  return presets[safeTone] ?? presets.sarcastic;
}

export function createAiRouter(deps: AiRouterDeps): Router {
  const { ai, ttsAi, hasApiKey, authMiddleware, aiRateLimiter, creditLedger } = deps;
  const router = Router();

  const guard = (creditCost: number): RequestHandler[] => [
    authMiddleware,
    aiRateLimiter,
    creditLedger.middleware(creditCost),
  ];

  // 1. Gemini 4 Hydrogen Vision Magic Captions (1 credit)
  router.post('/api/magic-captions', ...guard(1), async (req: Request, res: Response) => {
    const { imageBase64, templateName, tone = 'sarcastic', topic = '' } = req.body as MagicCaptionRequest;
    const safeTone = typeof tone === 'string' ? tone.slice(0, 50).toLowerCase().trim() : 'sarcastic';
    const safeTopic = typeof topic === 'string' ? topic.slice(0, 200).trim() : '';
    const safeTemplate = typeof templateName === 'string' ? templateName.slice(0, 100).trim() : '';

    // Validate binary image signature whenever a raster image payload is provided
    let validatedImage: { mimeType: string; base64Data: string } | null = null;
    if (typeof imageBase64 === 'string' && imageBase64.trim().length > 0 && !imageBase64.includes('image/svg+xml')) {
      const check = validateBase64Image(imageBase64, 10 * 1024 * 1024);
      if (!check.valid || !check.mimeType || !check.base64Data) {
        return res.status(400).json({ error: check.reason || 'Invalid image payload.' });
      }
      validatedImage = { mimeType: check.mimeType, base64Data: check.base64Data };
    }

    if (!hasApiKey) {
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        captions: getFallbackCaptions(safeTone),
        detectedScene: safeTemplate || 'Uploaded meme image',
        note: 'Offline demo captions active. Configure GEMINI_API_KEY on the server for live vision analysis.',
      });
    }

    try {
      const promptInstructions = `
You are a world-class viral meme creator and internet comedy writer with deep visual intelligence.
Analyze this uploaded meme image / photo in detail:
1. Identify the key visual content, subjects, visible objects, facial expressions, gestures, and overall scene context.
2. Formulate exactly 5 distinct, highly relevant, and hilarious meme captions specifically tailored to what is visible in the image.
User preferred comedy tone: ${safeTone}.
${safeTopic ? `User specified context or topic focus: "${safeTopic}".` : ''}

Requirements for each of the 5 captions:
- topText: setup line (concise, high impact)
- bottomText: punchline line (clever twist or funny resolution)
- singleLine: unified meme quote version
- vibe: 2-3 word vibe tag
- category: category tag
detectedScene: A concise, insightful description of the detected subjects and comedic premise.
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
      parts.push({ text: promptInstructions });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: 'You are an elite meme lord and comedy writer who understands viral formats, visual pacing, irony, sarcasm, Gen-Z humor, and tech culture.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedScene: { type: Type.STRING },
              captions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topText: { type: Type.STRING },
                    bottomText: { type: Type.STRING },
                    singleLine: { type: Type.STRING },
                    vibe: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                  required: ['topText', 'bottomText', 'singleLine', 'vibe', 'category'],
                },
              },
            },
            required: ['captions', 'detectedScene'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      if (parsed.captions && Array.isArray(parsed.captions) && parsed.captions.length > 0) {
        return res.json({
          success: true,
          simulated: false,
          status: 'completed',
          captions: parsed.captions.slice(0, 5),
          detectedScene: parsed.detectedScene || safeTemplate || 'Analyzed Image',
        });
      }

      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        captions: getFallbackCaptions(safeTone),
        detectedScene: safeTemplate || 'Uploaded Meme',
      });
    } catch (error: unknown) {
      console.error('Gemini Magic Caption Error:', getErrorMessage(error, 'Caption request failed'));
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        captions: getFallbackCaptions(safeTone),
        detectedScene: safeTemplate || 'Meme Template',
      });
    }
  });

  // 2. Vector Scene Art Generator (2 credits, allowlist SVG sanitization)
  router.post('/api/generate-meme-image', ...guard(2), async (req: Request, res: Response) => {
    const { prompt, aspectRatio = '1:1' } = req.body as { prompt?: unknown; aspectRatio?: unknown };
    const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 400).trim() : '';

    if (!safePrompt) {
      return res.status(400).json({ error: 'Prompt is required for meme scene generation.' });
    }

    const dims =
      aspectRatio === '16:9'
        ? { w: 1280, h: 720 }
        : aspectRatio === '9:16'
        ? { w: 720, h: 1280 }
        : aspectRatio === '4:3'
        ? { w: 1024, h: 768 }
        : { w: 1024, h: 1024 };

    const escapeXml = (str: string) =>
      str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const buildLocalSvgFallback = (title: string) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dims.w} ${dims.h}" width="${dims.w}" height="${dims.h}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#083344"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <circle cx="${dims.w / 2}" cy="${dims.h * 0.45}" r="${Math.min(dims.w, dims.h) * 0.36}" fill="url(#glow)"/>
  <g stroke="#22d3ee" stroke-opacity="0.22" fill="none" stroke-width="2">
    <circle cx="${dims.w / 2}" cy="${dims.h * 0.45}" r="${Math.min(dims.w, dims.h) * 0.28}"/>
    <circle cx="${dims.w / 2}" cy="${dims.h * 0.45}" r="${Math.min(dims.w, dims.h) * 0.18}"/>
    <line x1="0" y1="${dims.h * 0.78}" x2="${dims.w}" y2="${dims.h * 0.78}"/>
  </g>
  <text x="50%" y="50%" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-weight="700" font-size="${Math.round(Math.min(dims.w, dims.h) * 0.045)}">${escapeXml(title.slice(0, 48))}</text>
</svg>`;
      return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    };

    if (!hasApiKey) {
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        imageUrl: buildLocalSvgFallback(safePrompt),
        engine: 'Procedural Vector Scene (Offline Preview)',
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Design a bold, expressive, stylized SVG illustration (viewBox="0 0 ${dims.w} ${dims.h}") for a meme background depicting: "${safePrompt}".
Rules:
- Output ONLY a single valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dims.w} ${dims.h}">...</svg> document (no markdown fences, no script tags, no external URLs).
- Leave clean framing at top and bottom for meme captions.
- Use rich layered gradients, geometric shapes, expressive silhouettes, and vibrant studio lighting.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const cleanedSvg = sanitizeGeneratedSvg((response.text || '').trim());
      const imageUrl = cleanedSvg
        ? `data:image/svg+xml;base64,${Buffer.from(cleanedSvg).toString('base64')}`
        : buildLocalSvgFallback(safePrompt);

      return res.json({
        success: true,
        simulated: !cleanedSvg,
        status: cleanedSvg ? 'completed' : 'simulated',
        imageUrl,
        engine: cleanedSvg ? 'Gemini 4 Hydrogen Vector Studio' : 'Procedural Vector Scene (Fallback)',
      });
    } catch (err: unknown) {
      console.error('Meme scene generation error:', getErrorMessage(err, 'Scene generation failed'));
      return res.status(500).json({ error: 'Scene generation failed. Please try again.' });
    }
  });

  // 3. Gemini 3.8 Flash Lite TTS Voiceover Narration (2 credits)
  router.post('/api/audio/tts', ...guard(2), async (req: Request, res: Response) => {
    const { text, voiceName = 'Kore', style = 'Expressive, clear video narrator' } = req.body as {
      text?: unknown;
      voiceName?: unknown;
      style?: unknown;
    };

    const safeText = typeof text === 'string' ? text.slice(0, 800).trim() : '';
    if (!safeText) {
      return res.status(400).json({ error: 'Narration text is required.' });
    }

    const validVoice = ALLOWED_TTS_VOICES.includes(voiceName as (typeof ALLOWED_TTS_VOICES)[number])
      ? (voiceName as string)
      : 'Kore';
    const safeStyle = typeof style === 'string' ? style.slice(0, 140).trim() : 'Expressive narrator';

    if (!hasApiKey) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY is not configured on the server. Set it in Settings > Secrets to generate Gemini TTS voiceovers.',
      });
    }

    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: safeText,
                speechMetadata: { style: safeStyle },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: validVoice },
            },
          },
        },
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;

      if (!base64Audio) {
        return res.status(502).json({ error: 'No audio returned from Gemini TTS model.' });
      }

      return res.json({
        success: true,
        simulated: false,
        status: 'completed',
        audioDataUrl: `data:audio/wav;base64,${base64Audio}`,
        mimeType: 'audio/wav',
        voiceName: validVoice,
        modelUsed: 'gemini-3.8-flash-lite-tts',
      });
    } catch (err: unknown) {
      console.error('Gemini TTS generation error:', getErrorMessage(err, 'Voiceover synthesis failed'));
      return res.status(500).json({ error: 'Voiceover synthesis failed. Please try again.' });
    }
  });

  // 4. AI Co-Director Chat (1 credit)
  router.post('/api/chat-director', ...guard(1), async (req: Request, res: Response) => {
    const { messages, role = 'Meme Director', deepThinking = false } = req.body as {
      messages?: ChatDirectorMessage[];
      role?: unknown;
      deepThinking?: unknown;
    };
    const safeRole = typeof role === 'string' ? role.slice(0, 60).trim() || 'Meme Director' : 'Meme Director';
    const safeMessages = Array.isArray(messages)
      ? messages
          .slice(-20)
          .filter((m) => typeof m?.text === 'string' && m.text.trim().length > 0)
          .map((m) => ({
            isUser: Boolean(m.isUser),
            text: String(m.text).slice(0, 1500).trim(),
          }))
      : [];

    if (!hasApiKey) {
      const lastMsg = safeMessages[safeMessages.length - 1]?.text || 'help';
      return res.json({
        simulated: true,
        status: 'simulated',
        reply: `[${safeRole} Offline Preview] For "${lastMsg}": Exaggerate the contrast between expectations and reality with a bold top setup and crisp bottom punchline.`,
        thinkingSteps: deepThinking
          ? [
              'Analyzed comedic premise and contrast ratio',
              'Calibrated font weight (Impact 72pt with 4px black stroke)',
              'Optimized hook for vertical short-form retention',
            ]
          : null,
      });
    }

    try {
      const formattedContents = safeMessages.map((m) => ({
        role: m.isUser ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents:
          formattedContents.length > 0
            ? formattedContents
            : [{ role: 'user', parts: [{ text: 'Suggest a viral meme concept.' }] }],
        config: {
          systemInstruction: `You are an elite creative Co-Director and meme strategist specializing in comedic timing, internet subcultures, viral framing, typography choices, and video scene pacing. Your role is: ${safeRole}. Be witty, practical, concise, and give actionable suggestions for text, composition, and colors.`,
          thinkingConfig: {
            thinkingLevel: deepThinking ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
          },
        },
      });

      return res.json({
        simulated: false,
        status: 'completed',
        reply: response.text || 'Keep the setup short and the punchline unexpected for maximum viral engagement.',
        thinkingSteps: deepThinking
          ? [
              'Evaluated emotional resonance and humor mechanics',
              'Assessed typography legibility across mobile screens',
              'Synthesized punchy punchline alternative',
            ]
          : null,
      });
    } catch (err: unknown) {
      console.error('Chat error:', getErrorMessage(err, 'Chat request failed'));
      return res.json({
        simulated: true,
        status: 'simulated',
        reply: 'Pro-tip: Increase font size, add a heavy black text outline, and keep the bottom punchline crisp.',
      });
    }
  });

  // 5. Prompt Expander (1 credit)
  router.post('/api/expand-prompt', ...guard(1), async (req: Request, res: Response) => {
    const { prompt } = req.body as { prompt?: unknown };
    const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 500).trim() : '';
    if (!safePrompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!hasApiKey) {
      return res.json({
        simulated: true,
        status: 'simulated',
        expanded: `${safePrompt}, dramatic cinematic lighting, photorealistic 8K, 35mm anamorphic lens flare, award-winning cinematography, ultra-detailed textures`,
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: `Enhance this short video / meme prompt into an ultra-vivid cinematic prompt under 35 words: "${safePrompt}"`,
        config: { temperature: 0.5 },
      });
      return res.json({
        simulated: false,
        status: 'completed',
        expanded: response.text?.trim() || safePrompt,
      });
    } catch {
      return res.json({
        simulated: true,
        status: 'simulated',
        expanded: `${safePrompt}, cinematic 4K resolution, 35mm lens, golden hour volumetric lighting`,
      });
    }
  });

  // 6. VLM Dense Re-Captioner (1 credit)
  router.post('/api/leo/vlm-recaption', ...guard(1), async (req: Request, res: Response) => {
    const { prompt, resolution = '8K Cinema Master' } = req.body as { prompt?: unknown; resolution?: unknown };
    const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 800).trim() : '';
    const safeResolution = typeof resolution === 'string' ? resolution.slice(0, 60).trim() : '8K Cinema Master';

    if (!safePrompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const fallbackCaption = `${safePrompt}. Master shot captured on ARRI Alexa 65 with Panavision Sphero 65 50mm T1.3 prime lens. Volumetric god-rays filtering through fine atmospheric haze, intricate micro-textures, photorealistic lighting, ACEScc color space.`;

    if (!hasApiKey) {
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        recaptioned: fallbackCaption,
        cameraOptics: 'ARRI Alexa 65 Large Format + Panavision Sphero 65 T1.3',
        lightingPhysics: 'Volumetric Rayleigh scattering with micro-specular sheen',
        vlmModel: 'Synthetic VLM (Offline Preview)',
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: `Synthesize a dense, photorealistic cinematography caption (under 75 words) for "${safePrompt}" targeting ${safeResolution}. Include camera optics, volumetric lighting, surface micro-textures, and motion flow. Output only the caption.`,
        config: { temperature: 0.6 },
      });

      return res.json({
        success: true,
        simulated: false,
        status: 'completed',
        recaptioned: response.text?.trim() || fallbackCaption,
        cameraOptics: 'Large Format 65mm Sensor, 50mm Anamorphic T1.4',
        lightingPhysics: 'Rayleigh atmospheric scatter, bidirectional subsurface scattering',
        vlmModel: 'Gemini 3.1 Flash Lite VLM',
      });
    } catch (err: unknown) {
      console.error('VLM re-caption error:', getErrorMessage(err, 'VLM re-caption failed'));
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        recaptioned: fallbackCaption,
        cameraOptics: 'ARRI Alexa 65 + Panavision Anamorphic',
        lightingPhysics: 'Volumetric scattering',
      });
    }
  });

  // 7. Multi-Agent Director Dialogue (1 credit)
  router.post('/api/director/dialogue', ...guard(1), async (req: Request, res: Response) => {
    try {
      const rawConcept = (req.body as { concept?: unknown })?.concept;
      const concept =
        typeof rawConcept === 'string' && rawConcept.trim()
          ? rawConcept.slice(0, 500).trim()
          : 'Cybernetic cityscape with volumetric holographic billboards';

      if (hasApiKey) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Generate collaborative JSON dialogue (4 items) for concept "${concept}" between roles "director", "cinematographer", "lighting", and "audio" with fields role, agentName, content, suggestedAction.`,
            config: { responseMimeType: 'application/json' },
          });

          const parsed = JSON.parse(response.text || '[]') as DirectorAgentResponse[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const timestamp = Date.now();
            const messages = parsed.slice(0, 8).map((m, idx) => ({
              id: `msg_${timestamp}_${idx}`,
              role: m.role || 'director',
              agentName: m.agentName || 'Agent',
              content: m.content || '',
              timestampEpochMs: timestamp + idx * 500,
              suggestedAction: m.suggestedAction,
            }));
            return res.json({ success: true, simulated: false, status: 'completed', messages });
          }
        } catch (geminiErr: unknown) {
          console.warn('Gemini director dialogue fallback triggered:', getErrorMessage(geminiErr, 'Fallback'));
        }
      }

      const now = Date.now();
      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        messages: [
          {
            id: `msg_${now}_0`,
            role: 'director',
            agentName: 'Aura Vance (Narrative Lead)',
            content: `For "${concept}", open on a wide establishing frame and sweep cleanly into the focal subject.`,
            timestampEpochMs: now,
            suggestedAction: {
              type: 'camera_orbit',
              description: 'Set initial camera tilt to +15° and distance to 750px',
              params: { orbitX: 15, orbitY: -20, distance: 750 },
            },
          },
          {
            id: `msg_${now}_1`,
            role: 'cinematographer',
            agentName: 'Kaelen Thorne (DP)',
            content: 'Configuring a smooth spline pass with 65mm compression and foreground rack focus.',
            timestampEpochMs: now + 600,
            suggestedAction: {
              type: 'depth_shift',
              description: 'Adjust focal plane depth to +30 for foreground clarity',
              params: { focalDepth: 30, depthMultiplier: 1.4 },
            },
          },
          {
            id: `msg_${now}_2`,
            role: 'lighting',
            agentName: 'Lyra Solis (Lighting)',
            content: 'Setting cyan ambient key light with a deep violet rim highlight.',
            timestampEpochMs: now + 1200,
            suggestedAction: {
              type: 'lighting_shift',
              description: 'Engage dual-tone Cyan / Deep Violet lighting',
              params: { quantumAmbient: '#00F2FE', specularGlow: 0.9, intensity: 1.3 },
            },
          },
          {
            id: `msg_${now}_3`,
            role: 'audio',
            agentName: 'Orion Kross (Audio)',
            content: 'Layering a sub-bass pulse and clean spatial transitions synced to scene beats.',
            timestampEpochMs: now + 1800,
            suggestedAction: {
              type: 'tempo_shift',
              description: 'Sync audio cues to storyboard tempo',
              params: { bpm: 128, audioHarmonics: true },
            },
          },
        ],
      });
    } catch (err: unknown) {
      console.error('Director dialogue error:', getErrorMessage(err, 'Director dialogue failed'));
      return res.status(500).json({ error: 'Director dialogue failed.' });
    }
  });

  // 8. Text-to-Animation Storyboard Compiler (1 credit)
  router.post('/api/animation/storyboard', ...guard(1), async (req: Request, res: Response) => {
    try {
      const {
        prompt = '',
        style = 'cosmic-odyssey',
        aspectRatio = '16:9',
        fps = 30,
        sceneCount = 5,
      } = req.body as {
        prompt?: unknown;
        style?: AnimationStyleId;
        aspectRatio?: AspectRatioId;
        fps?: 24 | 30 | 60;
        sceneCount?: unknown;
      };

      const safePrompt = typeof prompt === 'string' ? prompt.slice(0, 2000).trim() : '';
      if (!safePrompt) {
        return res.status(400).json({ error: 'Animation text prompt is required' });
      }

      const validStyle: AnimationStyleId = ANIMATION_STYLES.some((s) => s.id === style)
        ? style
        : 'cosmic-odyssey';
      const validAspect: AspectRatioId = ['16:9', '9:16', '1:1'].includes(aspectRatio)
        ? aspectRatio
        : '16:9';
      const validFps: 24 | 30 | 60 = fps === 24 || fps === 60 ? fps : 30;
      const clampedScenes = Math.max(2, Math.min(6, Number(sceneCount) || 5));

      const fallbackProject = compilePromptToStoryboard(safePrompt, validStyle, {
        aspectRatio: validAspect,
        fps: validFps,
      });

      if (!hasApiKey) {
        return res.json({
          success: true,
          simulated: true,
          status: 'simulated',
          project: fallbackProject,
        });
      }

      try {
        const stylePalette = getStylePalette(validStyle);
        const aiPromise = ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Break this story or visual prompt into ${clampedScenes} sequential animated scenes for a procedural 2D motion video generator.
Prompt: "${safePrompt}"
Visual Style: "${validStyle}"
Allowed motifs: ${VALID_MOTIFS.join(', ')}
Allowed camera motions: ${VALID_CAMERA_MOTIONS.join(', ')}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              'You are an animation director. Produce concise, cinematic scene titles, short one-sentence narrator captions, visual prompts, and appropriate motifs and camera moves from the allowed lists.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                scenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      narration: { type: Type.STRING },
                      visualPrompt: { type: Type.STRING },
                      durationSec: { type: Type.NUMBER },
                      motif: { type: Type.STRING },
                      cameraMotion: { type: Type.STRING },
                    },
                    required: ['title', 'narration', 'visualPrompt', 'durationSec', 'motif', 'cameraMotion'],
                  },
                },
              },
              required: ['title', 'scenes'],
            },
          },
        });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Storyboard generation timeout')), 7500)
        );
        const response = await Promise.race([aiPromise, timeoutPromise]);

        const parsed = JSON.parse(response.text || '{}') as {
          title?: string;
          scenes?: Array<{
            title?: string;
            narration?: string;
            visualPrompt?: string;
            durationSec?: number;
            motif?: string;
            cameraMotion?: string;
          }>;
        };

        if (Array.isArray(parsed.scenes) && parsed.scenes.length >= 2) {
          const mappedScenes = parsed.scenes.slice(0, 6).map((s, idx) => {
            const motif: VisualMotifId = VALID_MOTIFS.includes(s.motif as VisualMotifId)
              ? (s.motif as VisualMotifId)
              : fallbackProject.scenes[idx % fallbackProject.scenes.length].motif;
            const cameraMotion: CameraMotionId = VALID_CAMERA_MOTIONS.includes(
              s.cameraMotion as CameraMotionId
            )
              ? (s.cameraMotion as CameraMotionId)
              : fallbackProject.scenes[idx % fallbackProject.scenes.length].cameraMotion;
            const durationSec = Math.max(2, Math.min(8, Math.round(Number(s.durationSec) || 4)));

            return {
              id: `scene_ai_${idx + 1}`,
              index: idx,
              title: (s.title || `Scene ${idx + 1}`).slice(0, 48),
              narration: (s.narration || safePrompt).slice(0, 180),
              visualPrompt: (s.visualPrompt || safePrompt).slice(0, 240),
              durationSec,
              motif,
              cameraMotion,
              palette: (idx % 2 === 0
                ? stylePalette
                : [stylePalette[1], stylePalette[2], stylePalette[0]]) as [string, string, string],
              particleDensity: 100 + (idx % 3) * 15,
            };
          });

          return res.json({
            success: true,
            simulated: false,
            status: 'completed',
            project: {
              id: `anim_ai_${Date.now()}`,
              title: (parsed.title || fallbackProject.title).slice(0, 64),
              sourcePrompt: safePrompt,
              style: validStyle,
              aspectRatio: validAspect,
              fps: validFps,
              scenes: mappedScenes,
              totalDurationSec: recalculateProjectDuration(mappedScenes),
              engineUsed: 'Gemini 4 Hydrogen Storyboard Director',
            },
          });
        }
      } catch (aiErr) {
        console.warn('Gemini 4 Hydrogen animation storyboard fallback:', getErrorMessage(aiErr, 'Fallback'));
      }

      return res.json({
        success: true,
        simulated: true,
        status: 'simulated',
        project: fallbackProject,
      });
    } catch (err: unknown) {
      console.error('Animation storyboard error:', getErrorMessage(err, 'Animation storyboard generation failed'));
      return res.status(500).json({ error: 'Animation storyboard generation failed.' });
    }
  });

  return router;
}
