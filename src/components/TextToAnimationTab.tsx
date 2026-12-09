import React, { useEffect, useRef, useState } from 'react';
import { studioApiFetch } from '../lib/studioApiClient';
import {
  Clapperboard,
  Download,
  Film,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ANIMATION_STYLES,
  ANIMATION_STORY_PRESETS,
  AnimationProject,
  AnimationScene,
  AnimationStyleId,
  AspectRatioId,
  CameraMotionId,
  VALID_CAMERA_MOTIONS,
  VALID_MOTIFS,
  VisualMotifId,
  compilePromptToStoryboard,
  formatAnimationTimecode,
  getPlaybackStateAtTime,
  recalculateProjectDuration,
} from '../utils/textToAnimationEngine';
import {
  getCanvasDimensions,
  recordAnimationProjectToWebm,
  renderAnimationFrame,
} from '../utils/animationCanvasRenderer';
import { QuantumClipHandoffPayload } from '../types/cinemaEngine';

interface TextToAnimationTabProps {
  initialPrompt?: string;
  initialPresetId?: string;
  onSendToCinema?: (payload: QuantumClipHandoffPayload) => void;
}

function buildInitialProject(
  initialPrompt?: string,
  initialPresetId?: string
): AnimationProject {
  if (initialPresetId) {
    const preset = ANIMATION_STORY_PRESETS.find((p) => p.id === initialPresetId);
    if (preset) {
      return {
        id: `anim_preset_${preset.id}`,
        title: preset.title,
        sourcePrompt: preset.prompt,
        style: preset.style,
        aspectRatio: '16:9',
        fps: 30,
        scenes: preset.scenes.map((s) => ({ ...s })),
        totalDurationSec: recalculateProjectDuration(preset.scenes),
        engineUsed: 'Master Chronicle Storyboard',
      };
    }
  }
  if (initialPrompt && initialPrompt.trim().length > 0) {
    return compilePromptToStoryboard(initialPrompt, 'cosmic-odyssey', {
      aspectRatio: '16:9',
      fps: 30,
    });
  }
  const master = ANIMATION_STORY_PRESETS[0];
  return {
    id: `anim_preset_${master.id}`,
    title: master.title,
    sourcePrompt: master.prompt,
    style: master.style,
    aspectRatio: '16:9',
    fps: 30,
    scenes: master.scenes.map((s) => ({ ...s })),
    totalDurationSec: recalculateProjectDuration(master.scenes),
    engineUsed: 'Master Chronicle Storyboard',
  };
}

export const TextToAnimationTab: React.FC<TextToAnimationTabProps> = ({
  initialPrompt,
  initialPresetId,
  onSendToCinema,
}) => {
  const initialProj = buildInitialProject(initialPrompt, initialPresetId);

  const [promptText, setPromptText] = useState<string>(initialProj.sourcePrompt);
  const [selectedStyle, setSelectedStyle] = useState<AnimationStyleId>(initialProj.style);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>(initialProj.aspectRatio);
  const [fps, setFps] = useState<24 | 30 | 60>(initialProj.fps);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [includeAmbientAudio, setIncludeAmbientAudio] = useState<boolean>(true);

  const [project, setProject] = useState<AnimationProject>(initialProj);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<{
    percent: number;
    status: string;
  } | null>(null);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);

  // Sync incoming external prompt / preset triggers from Chronicles or other tabs
  useEffect(() => {
    if (!initialPrompt && !initialPresetId) return;
    const nextProj = buildInitialProject(initialPrompt, initialPresetId);
    setPromptText(nextProj.sourcePrompt);
    setSelectedStyle(nextProj.style);
    setProject(nextProj);
    timeRef.current = 0;
    setCurrentTimeSec(0);
    setIsPlaying(true);
    setExportedVideoUrl(null);
  }, [initialPrompt, initialPresetId]);

  // Cleanup generated Blob URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (exportedVideoUrl) {
        URL.revokeObjectURL(exportedVideoUrl);
      }
    };
  }, [exportedVideoUrl]);

  // Animation playback loop paced to project.fps; renders single frame when paused
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dims = getCanvasDimensions(project.aspectRatio);
    if (canvas.width !== dims.width || canvas.height !== dims.height) {
      canvas.width = dims.width;
      canvas.height = dims.height;
    }

    if (isExporting) {
      return;
    }

    // Draw current frame immediately (for paused state, scrubs, and initial paint)
    renderAnimationFrame(ctx, dims.width, dims.height, project, timeRef.current, showSubtitles);

    if (!isPlaying) {
      return;
    }

    let rafId = 0;
    let lastTick = performance.now();
    let lastDraw = lastTick;
    let lastUiSync = lastTick;
    const frameIntervalMs = 1000 / Math.max(12, Math.min(60, project.fps || 30));

    const draw = (now: number) => {
      const elapsedSinceDraw = now - lastDraw;
      if (elapsedSinceDraw >= frameIntervalMs) {
        const dt = Math.min(0.25, (now - lastTick) / 1000);
        lastTick = now;
        lastDraw = now;

        const total = Math.max(1, project.totalDurationSec);
        let nextTime = timeRef.current + dt;
        if (nextTime >= total) {
          nextTime = 0;
        }
        timeRef.current = nextTime;

        renderAnimationFrame(ctx, dims.width, dims.height, project, nextTime, showSubtitles);

        if (now - lastUiSync >= 120) {
          lastUiSync = now;
          setCurrentTimeSec(nextTime);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isExporting, project, showSubtitles]);

  // Ensure paused scrubs and manual edits repaint immediately
  useEffect(() => {
    if (isPlaying || isExporting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dims = getCanvasDimensions(project.aspectRatio);
    renderAnimationFrame(ctx, dims.width, dims.height, project, currentTimeSec, showSubtitles);
  }, [isPlaying, isExporting, project, showSubtitles, currentTimeSec]);

  const handleLoadPreset = (presetId: string) => {
    const preset = ANIMATION_STORY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextProj: AnimationProject = {
      id: `anim_preset_${preset.id}_${Date.now()}`,
      title: preset.title,
      sourcePrompt: preset.prompt,
      style: preset.style,
      aspectRatio,
      fps,
      scenes: preset.scenes.map((s) => ({ ...s })),
      totalDurationSec: recalculateProjectDuration(preset.scenes),
      engineUsed: 'Master Chronicle Storyboard',
    };
    setPromptText(preset.prompt);
    setSelectedStyle(preset.style);
    setProject(nextProj);
    timeRef.current = 0;
    setCurrentTimeSec(0);
    setIsPlaying(true);
    setStatusError(null);
  };

  const handleGenerateAnimation = async () => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setStatusError('Enter a story or scene prompt to generate an animation.');
      return;
    }

    setStatusError(null);
    setIsGenerating(true);

    try {
      const response = await studioApiFetch('/api/animation/storyboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          style: selectedStyle,
          aspectRatio,
          fps,
          sceneCount: 5,
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error || `Storyboard generator returned ${response.status}`);
      }

      const data = (await response.json()) as {
        success?: boolean;
        project?: AnimationProject;
      };

      const nextProject =
        data.project ||
        compilePromptToStoryboard(trimmed, selectedStyle, { aspectRatio, fps });

      setProject(nextProject);
      timeRef.current = 0;
      setCurrentTimeSec(0);
      setIsPlaying(true);
    } catch {
      // Deterministic client-side compiler guarantees immediate animated output
      const localProject = compilePromptToStoryboard(trimmed, selectedStyle, {
        aspectRatio,
        fps,
      });
      setProject(localProject);
      timeRef.current = 0;
      setCurrentTimeSec(0);
      setIsPlaying(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleScrub = (nextSec: number) => {
    timeRef.current = nextSec;
    setCurrentTimeSec(nextSec);
  };

  const handleJumpToScene = (sceneIdx: number) => {
    let offset = 0;
    for (let i = 0; i < sceneIdx; i++) {
      offset += project.scenes[i]?.durationSec || 0;
    }
    handleScrub(offset + 0.05);
    setIsPlaying(true);
  };

  const handleUpdateScene = (
    sceneIdx: number,
    patch: Partial<AnimationScene>
  ) => {
    setProject((prev) => {
      const nextScenes = prev.scenes.map((sc, idx) =>
        idx === sceneIdx ? { ...sc, ...patch } : sc
      );
      return {
        ...prev,
        scenes: nextScenes,
        totalDurationSec: recalculateProjectDuration(nextScenes),
      };
    });
  };

  const handleStyleOrSpecChange = (
    nextStyle: AnimationStyleId,
    nextAspect: AspectRatioId,
    nextFps: 24 | 30 | 60
  ) => {
    setSelectedStyle(nextStyle);
    setAspectRatio(nextAspect);
    setFps(nextFps);
    setProject((prev) => ({
      ...prev,
      style: nextStyle,
      aspectRatio: nextAspect,
      fps: nextFps,
    }));
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setStatusError(null);
      setIsPlaying(false);
      setIsExporting(true);
      setExportProgress({ percent: 2, status: 'Initializing animation video encoder...' });

      const blob = await recordAnimationProjectToWebm(
        canvas,
        project,
        showSubtitles,
        includeAmbientAudio,
        (percent, status) => setExportProgress({ percent, status })
      );

      if (exportedVideoUrl) {
        URL.revokeObjectURL(exportedVideoUrl);
      }
      const nextUrl = URL.createObjectURL(blob);
      setExportedVideoUrl(nextUrl);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Video export failed';
      setStatusError(message);
    } finally {
      setIsExporting(false);
      setExportProgress(null);
      setIsPlaying(true);
    }
  };

  const playbackState = getPlaybackStateAtTime(project.scenes, currentTimeSec);

  const stageAspectClass =
    project.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[520px] mx-auto'
      : project.aspectRatio === '1:1'
      ? 'aspect-square max-h-[500px] mx-auto'
      : 'aspect-video w-full';

  return (
    <div className="flex flex-col gap-6 w-full min-w-0 max-w-7xl mx-auto py-3 sm:py-6 px-3 sm:px-4">
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="max-w-2xl min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400 mb-1.5">
            <span>TEXT-TO-ANIMATION STUDIO</span>
            <span aria-hidden="true">·</span>
            <span>{project.engineUsed.toUpperCase()}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-emerald-400">
              {project.scenes.length} SCENES · {project.totalDurationSec}s
            </span>
          </div>
          <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5 text-balance">
            <Clapperboard className="w-6 h-6 text-cyan-400 shrink-0" />
            <span>Text-to-Animation Video Generator</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
            Turn any story, prompt, or the 5-Age Unified Chronicle into a multi-scene animated video with real-time 60 FPS canvas synthesis and downloadable WebM export.
          </p>
        </div>

        {/* Preset Storyboard Quick Loaders */}
        <div className="grid grid-cols-2 gap-1.5 w-full lg:w-auto lg:shrink-0">
          {ANIMATION_STORY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.id)}
              className="min-h-[38px] min-w-0 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/70 hover:border-cyan-500/70 hover:text-cyan-300 text-[11px] sm:text-xs font-medium text-slate-300 transition-colors cursor-pointer text-center truncate"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (5 cols): Text Script & Direction Controls */}
        <section
          aria-label="Animation Script and Direction"
          className="lg:col-span-5 min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="animation-prompt-input"
              className="text-xs font-semibold text-slate-200 flex items-center justify-between"
            >
              <span>Story Script or Text Prompt</span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {promptText.length} chars
              </span>
            </label>
            <textarea
              id="animation-prompt-input"
              aria-label="Animation story or prompt"
              rows={5}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Write multi-sentence scenes or paste any story prompt to animate..."
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-sm text-white placeholder:text-slate-500 leading-relaxed"
            />
          </div>

          {/* Style Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="animation-style-select"
              className="text-xs font-medium text-slate-300 block"
            >
              Visual Animation Style
            </label>
            <select
              id="animation-style-select"
              value={selectedStyle}
              onChange={(e) =>
                handleStyleOrSpecChange(
                  e.target.value as AnimationStyleId,
                  aspectRatio,
                  fps
                )
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-xs text-white cursor-pointer"
            >
              {ANIMATION_STYLES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400">
              {ANIMATION_STYLES.find((s) => s.id === selectedStyle)?.description}
            </p>
          </div>

          {/* Aspect Ratio & Frame Rate */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="animation-aspect-select"
                className="text-xs font-medium text-slate-300 block"
              >
                Aspect Ratio
              </label>
              <select
                id="animation-aspect-select"
                value={aspectRatio}
                onChange={(e) =>
                  handleStyleOrSpecChange(
                    selectedStyle,
                    e.target.value as AspectRatioId,
                    fps
                  )
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-xs text-white font-mono cursor-pointer"
              >
                <option value="16:9">16:9 Landscape</option>
                <option value="9:16">9:16 Vertical</option>
                <option value="1:1">1:1 Square</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="animation-fps-select"
                className="text-xs font-medium text-slate-300 block"
              >
                Frame Rate
              </label>
              <select
                id="animation-fps-select"
                value={fps}
                onChange={(e) =>
                  handleStyleOrSpecChange(
                    selectedStyle,
                    aspectRatio,
                    Number(e.target.value) as 24 | 30 | 60
                  )
                }
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-xs text-white font-mono cursor-pointer"
              >
                <option value={24}>24 FPS Cinema</option>
                <option value={30}>30 FPS Smooth</option>
                <option value={60}>60 FPS Fluid</option>
              </select>
            </div>
          </div>

          {/* Subtitle & Audio Toggles */}
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showSubtitles}
                onChange={(e) => setShowSubtitles(e.target.checked)}
                className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
              />
              <span>Burn Scene Captions</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeAmbientAudio}
                onChange={(e) => setIncludeAmbientAudio(e.target.checked)}
                className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
              />
              <span className="flex items-center gap-1">
                {includeAmbientAudio ? (
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                )}
                Synthesize Ambient Audio
              </span>
            </label>
          </div>

          {statusError && (
            <div
              role="alert"
              className="p-3 rounded-xl border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200"
            >
              {statusError}
            </div>
          )}

          {/* Primary Action */}
          <button
            type="button"
            onClick={handleGenerateAnimation}
            disabled={isGenerating || isExporting}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Directing Animation Storyboard...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Generate Animation Video</span>
              </>
            )}
          </button>
        </section>

        {/* Right (7 cols): Live Animation Viewport, Transport & WebM Video Export */}
        <section
          aria-label="Animation Video Preview Stage"
          className="lg:col-span-7 min-w-0 rounded-2xl border border-slate-800 bg-[#080C14]/90 p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Video className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="font-semibold text-white truncate">
                {project.title}
              </span>
            </div>
            <div className="font-mono text-slate-400 tabular-nums min-w-0 max-w-full truncate">
              Scene {String(playbackState.sceneIndex + 1).padStart(2, '0')} /{' '}
              {String(project.scenes.length).padStart(2, '0')} ·{' '}
              <span className="text-cyan-300">{playbackState.scene.title}</span>
            </div>
          </div>

          {/* Live Animated Canvas Stage */}
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-black flex items-center justify-center">
            <canvas
              ref={canvasRef}
              data-testid="animation-stage-canvas"
              className={`${stageAspectClass} block object-contain max-w-full`}
            />
          </div>

          {/* Scrubber & Transport Controls */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                onClick={() => setIsPlaying((p) => !p)}
                disabled={isExporting}
                className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                aria-label="Restart animation"
                onClick={() => {
                  handleScrub(0);
                  setIsPlaying(true);
                }}
                disabled={isExporting}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>

              <span className="font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap ml-auto sm:ml-0 sm:order-last shrink-0">
                {formatAnimationTimecode(currentTimeSec)} /{' '}
                {formatAnimationTimecode(project.totalDurationSec)}
              </span>

              <input
                type="range"
                aria-label="Animation timeline scrubber"
                min={0}
                max={Math.max(1, project.totalDurationSec)}
                step={0.1}
                value={currentTimeSec}
                onChange={(e) => handleScrub(parseFloat(e.target.value))}
                disabled={isExporting}
                className="w-full sm:w-auto sm:flex-1 min-w-0 accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Export Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={handleExportVideo}
                disabled={isExporting}
                className="min-h-[42px] max-w-full px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Film className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isExporting && exportProgress
                    ? `${exportProgress.status} (${exportProgress.percent}%)`
                    : 'Render & Export .webm Video'}
                </span>
              </button>

              {onSendToCinema && (
                <button
                  type="button"
                  onClick={() =>
                    onSendToCinema({
                      id: project.id,
                      name: `Animation: ${project.title.slice(0, 28)}`,
                      previewUrl:
                        canvasRef.current?.toDataURL('image/png') || '',
                      durationSeconds: project.totalDurationSec,
                      spatialResolution: '4K-Spatial',
                      fps: project.fps,
                      odeSolver: 'dormand-prince-5',
                      audioStems: includeAmbientAudio
                        ? ['Procedural Ambient Synth Stem']
                        : [],
                      cameraChoreography: '6-Axis Spline',
                      qubitLatticeCoherence: 0.996,
                      timestampEpochMs: Date.now(),
                    })
                  }
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950 hover:border-cyan-500/60 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Clapperboard className="w-3.5 h-3.5 shrink-0" />
                  <span>Send to Cinema VFX</span>
                </button>
              )}
            </div>

            {/* Rendered WebM Video Player & Download */}
            {exportedVideoUrl && (
              <div className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-950/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-300">
                    Rendered WebM Animation Video Ready
                  </span>
                  <a
                    href={exportedVideoUrl}
                    download={`memeforge-animation-${Date.now()}.webm`}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .webm</span>
                  </a>
                </div>
                <video
                  key={exportedVideoUrl}
                  src={exportedVideoUrl}
                  controls
                  playsInline
                  preload="auto"
                  data-testid="exported-webm-video"
                  className="w-full rounded-lg border border-slate-800 max-h-[260px] bg-black"
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Scene-by-Scene Storyboard Strip */}
      <section
        aria-label="Animation Scene Storyboard"
        className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Scene-by-Scene Storyboard &amp; Motion Editor
            </h3>
            <p className="text-xs text-slate-400">
              Click any scene to jump the playhead, or customize its motif, camera trajectory, duration, and narration caption live.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            Total Runtime: {project.totalDurationSec}s
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {project.scenes.map((scene, idx) => {
            const isCurrent = idx === playbackState.sceneIndex;
            return (
              <div
                key={scene.id}
                className={`p-4 rounded-xl border min-w-0 space-y-3 transition-colors ${
                  isCurrent
                    ? 'border-cyan-500 bg-cyan-950/25'
                    : 'border-slate-800 bg-slate-950/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleJumpToScene(idx)}
                    className="text-left text-xs font-bold text-white hover:text-cyan-300 truncate min-w-0 cursor-pointer"
                  >
                    <span className="font-mono tabular-nums text-cyan-400 mr-1.5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {scene.title}
                  </button>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                    {scene.durationSec}s
                  </span>
                </div>

                <input
                  type="text"
                  aria-label={`Scene ${idx + 1} narration`}
                  value={scene.narration}
                  onChange={(e) =>
                    handleUpdateScene(idx, { narration: e.target.value })
                  }
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none text-xs text-slate-200"
                />

                <div className="grid grid-cols-3 gap-2 text-[11px] min-w-0">
                  <select
                    aria-label={`Scene ${idx + 1} visual motif`}
                    value={scene.motif}
                    onChange={(e) =>
                      handleUpdateScene(idx, {
                        motif: e.target.value as VisualMotifId,
                      })
                    }
                    className="w-full min-w-0 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 cursor-pointer"
                  >
                    {VALID_MOTIFS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Scene ${idx + 1} camera motion`}
                    value={scene.cameraMotion}
                    onChange={(e) =>
                      handleUpdateScene(idx, {
                        cameraMotion: e.target.value as CameraMotionId,
                      })
                    }
                    className="w-full min-w-0 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 cursor-pointer"
                  >
                    {VALID_CAMERA_MOTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Scene ${idx + 1} duration`}
                    value={scene.durationSec}
                    onChange={(e) =>
                      handleUpdateScene(idx, {
                        durationSec: Number(e.target.value),
                      })
                    }
                    className="w-full min-w-0 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono cursor-pointer"
                  >
                    {[2, 3, 4, 5, 6, 8].map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}s
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
