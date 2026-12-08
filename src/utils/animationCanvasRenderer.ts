import {
  AnimationProject,
  AnimationScene,
  AnimationStyleId,
  AspectRatioId,
  getPlaybackStateAtTime,
} from './textToAnimationEngine';

export function getCanvasDimensions(aspectRatio: AspectRatioId): {
  width: number;
  height: number;
} {
  switch (aspectRatio) {
    case '9:16':
      return { width: 720, height: 1280 };
    case '1:1':
      return { width: 960, height: 960 };
    case '16:9':
    default:
      return { width: 1280, height: 720 };
  }
}

function hashSeed(str: string, idx: number): number {
  let h = 2166136261 ^ idx;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function applyCameraTransform(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: AnimationScene,
  progress: number
): void {
  const cx = width / 2;
  const cy = height / 2;
  ctx.translate(cx, cy);

  switch (scene.cameraMotion) {
    case 'dolly-in': {
      const scale = 1 + progress * 0.16;
      ctx.scale(scale, scale);
      break;
    }
    case 'orbit-pan': {
      const shiftX = Math.sin(progress * Math.PI * 2) * (width * 0.035);
      const tilt = Math.sin(progress * Math.PI) * 0.035;
      ctx.translate(shiftX, 0);
      ctx.rotate(tilt);
      ctx.scale(1.06, 1.06);
      break;
    }
    case 'warp-tunnel': {
      const pulse = 1 + Math.sin(progress * Math.PI) * 0.22;
      ctx.rotate(progress * 0.14);
      ctx.scale(pulse, pulse);
      break;
    }
    case 'parallax-drift': {
      const dx = (progress - 0.5) * width * 0.06;
      const dy = Math.sin(progress * Math.PI) * -height * 0.02;
      ctx.translate(dx, dy);
      ctx.scale(1.08, 1.08);
      break;
    }
    case 'kinetic-shake': {
      const shakeX = Math.sin(progress * 55) * 4;
      const shakeY = Math.cos(progress * 47) * 3;
      ctx.translate(shakeX, shakeY);
      ctx.scale(1.05 + progress * 0.08, 1.05 + progress * 0.08);
      break;
    }
  }

  ctx.translate(-cx, -cy);
}

function drawStarfield(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: AnimationScene,
  progress: number,
  style: AnimationStyleId
): void {
  const count = Math.min(180, Math.max(40, scene.particleDensity));
  const [c1, c2, c3] = scene.palette;

  for (let i = 0; i < count; i++) {
    const sx = hashSeed(scene.id + 'x', i);
    const sy = hashSeed(scene.id + 'y', i);
    const speed = 0.2 + hashSeed(scene.id + 'v', i) * 0.9;
    const size = 1 + hashSeed(scene.id + 's', i) * 2.4;

    let x = sx * width;
    let y = sy * height;

    if (scene.cameraMotion === 'warp-tunnel') {
      const dx = x - width / 2;
      const dy = y - height / 2;
      const zoom = 1 + ((progress * speed * 1.6) % 1.4);
      x = width / 2 + dx * zoom;
      y = height / 2 + dy * zoom;
    } else {
      x = ((sx + progress * speed * 0.18) % 1) * width;
    }

    const alpha = 0.35 + 0.55 * Math.abs(Math.sin(progress * Math.PI * 3 + i));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 5 === 0 ? c1 : i % 7 === 0 ? c2 : c3;

    if (style === 'retro-pixel') {
      ctx.fillRect(Math.round(x), Math.round(y), size * 1.4, size * 1.4);
    } else {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawMotifLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: AnimationScene,
  progress: number
): void {
  const cx = width / 2;
  const cy = height * 0.45;
  const radius = Math.min(width, height) * 0.27;
  const [primary, secondary, accent] = scene.palette;

  ctx.save();

  switch (scene.motif) {
    case 'overvoid-dream': {
      // Expanding dream tendrils & seven subtle silhouettes of the Endless
      for (let r = 1; r <= 5; r++) {
        ctx.beginPath();
        const ringR = radius * (0.4 + r * 0.28 + Math.sin(progress * Math.PI * 2 + r) * 0.06);
        ctx.strokeStyle = r % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.22 + (5 - r) * 0.08;
        ctx.lineWidth = 1.6;
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
          const wobble = Math.sin(a * 5 + progress * Math.PI * 4 + r) * 14;
          const px = cx + Math.cos(a) * (ringR + wobble);
          const py = cy + Math.sin(a) * (ringR * 0.68 + wobble);
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // Seven Endless Pillars
      for (let k = -3; k <= 3; k++) {
        const px = cx + k * (radius * 0.32);
        const h = radius * (0.55 - Math.abs(k) * 0.06) * (0.85 + 0.15 * Math.sin(progress * 6 + k));
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = k === 0 ? accent : secondary;
        ctx.fillRect(px - 3, cy - h * 0.5, 6, h);
      }
      break;
    }

    case 'star-forge': {
      // Harmonic luminous accretion rings & central newborn star
      const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 0.9);
      coreGrad.addColorStop(0, accent);
      coreGrad.addColorStop(0.35, primary);
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2);
      ctx.fill();

      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(progress * (ring % 2 === 0 ? 1.2 : -0.9) + ring * 0.5);
        ctx.scale(1, 0.35 + ring * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, radius * (0.75 + ring * 0.32), 0, Math.PI * 2);
        ctx.strokeStyle = ring === 1 ? accent : primary;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'fleet-battle': {
      // Opposing battle lines with kinetic beam arcs and shockwave bursts
      for (let i = 0; i < 10; i++) {
        const leftY = cy - radius + i * (radius * 0.22);
        const lx = cx - radius * 1.15 + progress * 65 + (i % 3) * 18;
        const rx = cx + radius * 1.15 - progress * 65 - (i % 2) * 20;

        ctx.globalAlpha = 0.85;
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.moveTo(lx + 18, leftY);
        ctx.lineTo(lx - 10, leftY - 6);
        ctx.lineTo(lx - 10, leftY + 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.moveTo(rx - 18, leftY + 10);
        ctx.lineTo(rx + 10, leftY + 4);
        ctx.lineTo(rx + 10, leftY + 16);
        ctx.closePath();
        ctx.fill();

        if ((i + Math.floor(progress * 10)) % 3 === 0) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(lx + 18, leftY);
          ctx.lineTo(rx - 18, leftY + 10);
          ctx.stroke();
        }
      }
      // Impact shockwave
      const burstR = ((progress * 2.4) % 1) * radius * 1.1;
      ctx.globalAlpha = Math.max(0, 1 - burstR / (radius * 1.1)) * 0.75;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, burstR, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'halo-ring': {
      // Tilted colossal orbital Halo Ring + firing pulse wave
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.28 + progress * 0.1);
      ctx.scale(1, 0.34);

      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.25, 0, Math.PI * 2);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 18;
      ctx.globalAlpha = 0.88;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.25, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.95;
      ctx.stroke();
      ctx.restore();

      // Superluminal ring pulse expanding outward
      const pulse = ((progress * 1.5) % 1) * radius * 2.4;
      ctx.globalAlpha = Math.max(0, 1 - pulse / (radius * 2.4)) * 0.65;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'time-vortex': {
      // Gallifreyan nested chronometer circles + spiraling temporal tunnel
      for (let layer = 1; layer <= 8; layer++) {
        const r = (layer / 8) * radius * 1.45;
        const rot = progress * Math.PI * 2 * (layer % 2 === 0 ? 1 : -1.2);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.2 + (layer / 8) * 0.55;
        ctx.strokeStyle = layer % 3 === 0 ? accent : layer % 2 === 0 ? secondary : primary;
        ctx.lineWidth = layer % 2 === 0 ? 2.5 : 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.15, Math.PI * 1.85);
        ctx.stroke();

        // Orbiting chronon nodes
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(Math.cos(0) * r, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'wildcard-aurora': {
      // Sweeping emerald/cyan auroras across skyway + ascending delta starship
      for (let wave = 0; wave < 4; wave++) {
        ctx.beginPath();
        const baseY = cy - radius * 0.4 + wave * 34;
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= width; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.01 + progress * Math.PI * 4 + wave) * 32 +
            Math.cos(x * 0.02 - progress * 5) * 14;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.55 - wave * 0.09;
        ctx.lineWidth = 10 - wave * 1.5;
        ctx.stroke();
      }
      // Ascending delta craft
      const shipY = cy + radius * 0.65 - progress * radius * 1.1;
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(cx, shipY - 22);
      ctx.lineTo(cx - 16, shipY + 14);
      ctx.lineTo(cx + 16, shipY + 14);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'manifold-loop': {
      // Crystalline 4D manifold mesh folding into luminous horizon
      const points: Array<{ x: number; y: number }> = [];
      const nodes = 12;
      for (let i = 0; i < nodes; i++) {
        const angle = (i / nodes) * Math.PI * 2 + progress * Math.PI * 0.8;
        const rMod = radius * (0.7 + 0.35 * Math.sin(progress * Math.PI * 2 + i * 1.5));
        points.push({
          x: cx + Math.cos(angle) * rMod * 1.2,
          y: cy + Math.sin(angle) * rMod * 0.78,
        });
      }
      ctx.lineWidth = 1.5;
      for (let i = 0; i < nodes; i++) {
        for (let j = i + 1; j < nodes; j++) {
          if ((i + j) % 2 === 0 || j === i + 1) {
            ctx.strokeStyle = (i + j) % 3 === 0 ? accent : primary;
            ctx.globalAlpha = 0.35;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of points) {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cyber-metropolis':
    default: {
      // Volumetric neon horizon grid & illuminated towers
      const horizonY = height * 0.66;
      ctx.strokeStyle = primary;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.2;
      for (let gx = -6; gx <= 6; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx + gx * 40, horizonY);
        ctx.lineTo(cx + gx * 220, height);
        ctx.stroke();
      }
      for (let t = 0; t < 11; t++) {
        const bw = width / 14;
        const bx = (t + 1.2) * (width / 13) - bw / 2;
        const bh = 65 + hashSeed('bldg', t) * (height * 0.34);
        ctx.fillStyle = '#0f172a';
        ctx.globalAlpha = 0.92;
        ctx.fillRect(bx, horizonY - bh, bw * 0.82, bh);
        ctx.strokeStyle = t % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = 0.7;
        ctx.strokeRect(bx, horizonY - bh, bw * 0.82, bh);
      }
      break;
    }
  }

  ctx.restore();
}

export function renderAnimationFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  project: AnimationProject,
  timeSec: number,
  showSubtitles = true
): void {
  const playback = getPlaybackStateAtTime(project.scenes, timeSec);
  const { scene, sceneProgress } = playback;
  const [primary, secondary, accent] = scene.palette;

  // 1. Background gradient
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#04070f');
  bg.addColorStop(0.55, '#091022');
  bg.addColorStop(1, '#060913');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ambient aura wash
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    20,
    width * 0.5,
    height * 0.44,
    Math.max(width, height) * 0.58
  );
  glow.addColorStop(0, `${primary}28`);
  glow.addColorStop(0.55, `${secondary}14`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. Camera transform + starfield + scene motif
  ctx.save();
  applyCameraTransform(ctx, width, height, scene, sceneProgress);
  drawStarfield(ctx, width, height, scene, sceneProgress, project.style);
  drawMotifLayer(ctx, width, height, scene, sceneProgress);
  ctx.restore();

  // 3. Style post-process overlays
  if (project.style === 'retro-pixel' || project.style === 'cyberpunk-neon') {
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < height; y += 6) {
      ctx.fillRect(0, y, width, 1);
    }
  } else if (project.style === 'noir-editorial') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(0, 0, width, height);
  }

  // 4. Cinematic letterbox / frame fade transitions
  const fadeAlpha =
    sceneProgress < 0.08
      ? 1 - sceneProgress / 0.08
      : sceneProgress > 0.92
      ? (sceneProgress - 0.92) / 0.08
      : 0;

  // 5. Lower-third scene title & narration captions
  if (showSubtitles) {
    const padX = Math.round(width * 0.055);
    const barHeight = Math.round(height * 0.22);
    const grad = ctx.createLinearGradient(0, height - barHeight - 40, 0, height);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(0.4, 'rgba(4, 7, 15, 0.78)');
    grad.addColorStop(1, 'rgba(4, 7, 15, 0.95)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height - barHeight - 40, width, barHeight + 40);

    const fontScale = Math.max(0.75, width / 1280);
    ctx.font = `600 ${Math.round(16 * fontScale)}px ui-monospace, SFMono-Regular, monospace`;
    ctx.fillStyle = accent;
    ctx.fillText(
      `SCENE ${String(playback.sceneIndex + 1).padStart(2, '0')} · ${scene.title.toUpperCase()}`,
      padX,
      height - Math.round(height * 0.14)
    );

    ctx.font = `600 ${Math.round(24 * fontScale)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.fillStyle = '#f8fafc';
    const lines = wrapLines(ctx, scene.narration, width - padX * 2);
    lines.forEach((line, idx) => {
      ctx.fillText(
        line,
        padX,
        height - Math.round(height * 0.095) + idx * Math.round(31 * fontScale)
      );
    });
  }

  if (fadeAlpha > 0) {
    ctx.fillStyle = `rgba(4, 7, 15, ${Math.min(0.85, fadeAlpha)})`;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

function pickSupportedMimeType(hasAudio: boolean): string {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder API is not supported in this browser');
  }
  const candidates = hasAudio
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]
    : ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'];

  for (const candidate of candidates) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return '';
}

function recordStreamPass(
  canvas: HTMLCanvasElement,
  ctx2d: CanvasRenderingContext2D,
  width: number,
  height: number,
  project: AnimationProject,
  showSubtitles: boolean,
  totalSec: number,
  captureFps: number,
  extraAudioTracks: MediaStreamTrack[],
  onProgress?: (percent: number, status: string) => void
): Promise<Blob> {
  // Ensure at least one initial frame is painted before opening captureStream
  renderAnimationFrame(ctx2d, width, height, project, 0, showSubtitles);

  const videoStream = canvas.captureStream(captureFps);
  const videoTrack = videoStream.getVideoTracks()[0];
  const tracks = [
    ...videoStream.getVideoTracks(),
    ...extraAudioTracks,
  ];
  const combinedStream = new MediaStream(tracks);
  const mimeType = pickSupportedMimeType(extraAudioTracks.length > 0);

  return new Promise<Blob>((resolve, reject) => {
    try {
      const recorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType })
        : new MediaRecorder(combinedStream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        for (const t of videoStream.getTracks()) t.stop();
        resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      };

      recorder.onerror = (err) => {
        for (const t of videoStream.getTracks()) t.stop();
        reject(err);
      };

      recorder.start(100);
      const startedAt = performance.now();
      const totalMs = totalSec * 1000;

      const tick = () => {
        const elapsedMs = performance.now() - startedAt;
        const tSec = Math.min(totalSec, elapsedMs / 1000);
        renderAnimationFrame(ctx2d, width, height, project, tSec, showSubtitles);

        if (
          videoTrack &&
          typeof (videoTrack as unknown as { requestFrame?: () => void })
            .requestFrame === 'function'
        ) {
          (videoTrack as unknown as { requestFrame: () => void }).requestFrame();
        }

        const pct = Math.min(99, Math.round((elapsedMs / totalMs) * 100));
        onProgress?.(
          pct,
          `Rendering animation frames (${tSec.toFixed(1)}s / ${totalSec.toFixed(1)}s)`
        );

        if (elapsedMs < totalMs) {
          requestAnimationFrame(tick);
        } else {
          onProgress?.(100, 'Encoding WebM animation file...');
          if (recorder.state === 'recording') {
            try {
              recorder.requestData();
            } catch {
              // ignore requestData errors on browsers that flush on stop
            }
            recorder.stop();
          }
        }
      };

      requestAnimationFrame(tick);
    } catch (err) {
      for (const t of videoStream.getTracks()) t.stop();
      reject(err);
    }
  });
}

export async function recordAnimationProjectToWebm(
  canvas: HTMLCanvasElement,
  project: AnimationProject,
  showSubtitles: boolean,
  includeAmbientAudio: boolean,
  onProgress?: (percent: number, status: string) => void
): Promise<Blob> {
  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) {
    throw new Error('Unable to acquire 2D rendering context');
  }

  const { width, height } = getCanvasDimensions(project.aspectRatio);
  canvas.width = width;
  canvas.height = height;

  const totalSec = Math.max(2, project.totalDurationSec);
  const captureFps = Math.min(30, project.fps || 30);

  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;

  try {
    if (includeAmbientAudio && typeof window !== 'undefined') {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtor) {
        audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') {
          await Promise.race([
            audioCtx.resume(),
            new Promise<void>((r) => setTimeout(r, 150)),
          ]);
        }
        if (audioCtx.state === 'running') {
          audioDest = audioCtx.createMediaStreamDestination();
          const freqs = [110, 164.81, 220];
          const masterGain = audioCtx.createGain();
          masterGain.gain.setValueAtTime(0.08, audioCtx.currentTime);
          masterGain.connect(audioDest);

          for (const f of freqs) {
            const osc = audioCtx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, audioCtx.currentTime);
            osc.connect(masterGain);
            osc.start();
            osc.stop(audioCtx.currentTime + totalSec + 0.1);
          }
        } else {
          await audioCtx.close().catch(() => {});
          audioCtx = null;
        }
      }
    }
  } catch {
    audioCtx = null;
    audioDest = null;
  }

  try {
    const audioTracks = audioDest ? audioDest.stream.getAudioTracks() : [];
    let blob = await recordStreamPass(
      canvas,
      ctx2d,
      width,
      height,
      project,
      showSubtitles,
      totalSec,
      captureFps,
      audioTracks,
      onProgress
    );

    // If audio-muxed MediaRecorder yielded an empty blob (e.g. headless environments without audio sinks),
    // fall back to clean video-only WebM pass so the exported video is always valid and playable.
    if (blob.size < 256 && audioTracks.length > 0) {
      blob = await recordStreamPass(
        canvas,
        ctx2d,
        width,
        height,
        project,
        showSubtitles,
        Math.min(4, totalSec),
        captureFps,
        [],
        onProgress
      );
    }

    if (blob.size < 64) {
      throw new Error('Browser video encoder returned an empty WebM stream.');
    }

    return blob;
  } finally {
    if (audioCtx) {
      audioCtx.close().catch(() => {});
    }
  }
}
