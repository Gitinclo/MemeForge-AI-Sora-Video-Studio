export type AnimationStyleId =
  | 'cosmic-odyssey'
  | 'anime-sakuga'
  | 'cyberpunk-neon'
  | 'noir-editorial'
  | 'retro-pixel';

export type CameraMotionId =
  | 'dolly-in'
  | 'orbit-pan'
  | 'warp-tunnel'
  | 'parallax-drift'
  | 'kinetic-shake';

export type VisualMotifId =
  | 'overvoid-dream'
  | 'star-forge'
  | 'fleet-battle'
  | 'halo-ring'
  | 'time-vortex'
  | 'wildcard-aurora'
  | 'manifold-loop'
  | 'cyber-metropolis';

export type AspectRatioId = '16:9' | '9:16' | '1:1';

export interface AnimationScene {
  id: string;
  index: number;
  title: string;
  narration: string;
  visualPrompt: string;
  durationSec: number;
  motif: VisualMotifId;
  cameraMotion: CameraMotionId;
  palette: [string, string, string];
  particleDensity: number;
}

export interface AnimationProject {
  id: string;
  title: string;
  sourcePrompt: string;
  style: AnimationStyleId;
  aspectRatio: AspectRatioId;
  fps: 24 | 30 | 60;
  scenes: AnimationScene[];
  totalDurationSec: number;
  engineUsed: string;
}

export interface PlaybackStateAtTime {
  sceneIndex: number;
  scene: AnimationScene;
  sceneElapsedSec: number;
  sceneProgress: number;
  totalDurationSec: number;
  overallProgress: number;
}

export interface AnimationStyleMeta {
  id: AnimationStyleId;
  name: string;
  description: string;
  defaultPalette: [string, string, string];
}

export const ANIMATION_STYLES: readonly AnimationStyleMeta[] = [
  {
    id: 'cosmic-odyssey',
    name: 'Cosmic Odyssey',
    description: 'Deep obsidian void, bioluminescent nebulae, and celestial geometry',
    defaultPalette: ['#06b6d4', '#6366f1', '#f59e0b'],
  },
  {
    id: 'anime-sakuga',
    name: 'Anime Sakuga',
    description: 'High-contrast impact frames, speed lines, and kinetic energy arcs',
    defaultPalette: ['#ec4899', '#38bdf8', '#fde047'],
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk 2060',
    description: 'Anamorphic scanlines, volumetric cyan grids, and chromatic bloom',
    defaultPalette: ['#22d3ee', '#a855f7', '#10b981'],
  },
  {
    id: 'noir-editorial',
    name: 'Archival Monochrome',
    description: 'Silver-halide stark contrast with restrained amber key highlights',
    defaultPalette: ['#e2e8f0', '#64748b', '#f59e0b'],
  },
  {
    id: 'retro-pixel',
    name: '16-Bit Vector Synth',
    description: 'Crisp phosphor gridlines, CRT scan textures, and arcade glow',
    defaultPalette: ['#34d399', '#818cf8', '#fb7185'],
  },
];

export const VALID_MOTIFS: readonly VisualMotifId[] = [
  'overvoid-dream',
  'star-forge',
  'fleet-battle',
  'halo-ring',
  'time-vortex',
  'wildcard-aurora',
  'manifold-loop',
  'cyber-metropolis',
];

export const VALID_CAMERA_MOTIONS: readonly CameraMotionId[] = [
  'dolly-in',
  'orbit-pan',
  'warp-tunnel',
  'parallax-drift',
  'kinetic-shake',
];

export interface AnimationPreset {
  id: string;
  label: string;
  title: string;
  style: AnimationStyleId;
  prompt: string;
  scenes: AnimationScene[];
}

export const ANIMATION_STORY_PRESETS: readonly AnimationPreset[] = [
  {
    id: 'master-timeline',
    label: '5-Age Master Chronicle',
    title: 'The Unified Master Chronicle (Ages 0–5 & The Loop)',
    style: 'cosmic-odyssey',
    prompt:
      'Age 0: The Overvoid dreams Azathoth and the Endless awaken. Age 1: Ainur sing galaxies into Eä while Celestials forge worlds. Age 2: Xeelee and Photino Birds clash while Necrons shatter C’tan stars. Age 3: Forerunners fire the Halo Array to purge the Flood. Age 4: Time Lords and Daleks tear open the Web of Time. Age 5 & Loop: Wildcard humanity outlasts cosmic empires, and the Downstreamers fold existence back into the Overvoid.',
    scenes: [
      {
        id: 'scene-age-0',
        index: 0,
        title: 'Age 0 · Before Time',
        narration: 'In the edgeless Overvoid, Azathoth dreams and the Endless open Destiny’s Book.',
        visualPrompt: 'Edgeless dark canvas fracturing into luminous dream ribbons and seven cosmic silhouettes',
        durationSec: 4,
        motif: 'overvoid-dream',
        cameraMotion: 'dolly-in',
        palette: ['#38bdf8', '#818cf8', '#f8fafc'],
        particleDensity: 90,
      },
      {
        id: 'scene-age-1',
        index: 1,
        title: 'Age 1 · The Singing',
        narration: 'The Ainur sing galaxies into law while Celestials and Titans sculpt newborn worlds.',
        visualPrompt: 'Golden harmonic rings weaving accretion disks beside towering armored star-forgers',
        durationSec: 4,
        motif: 'star-forge',
        cameraMotion: 'orbit-pan',
        palette: ['#f59e0b', '#38bdf8', '#fde68a'],
        particleDensity: 110,
      },
      {
        id: 'scene-age-2',
        index: 2,
        title: 'Age 2 · The Deep Wars',
        narration: 'Xeelee and Photino Birds rewrite cosmic history as Necrons shatter their star-gods.',
        visualPrompt: 'Cosmic-string ring battlefields with emerald gauss arcs and dying stars',
        durationSec: 4,
        motif: 'fleet-battle',
        cameraMotion: 'kinetic-shake',
        palette: ['#10b981', '#f43f5e', '#38bdf8'],
        particleDensity: 130,
      },
      {
        id: 'scene-age-3',
        index: 3,
        title: 'Age 3 · The Great Fall',
        narration: 'The Halo Array fires across the Milky Way while Reapers descend on Prothean spires.',
        visualPrompt: 'Colossal orbital ring firing a cyan pulse across spiral galaxies',
        durationSec: 4,
        motif: 'halo-ring',
        cameraMotion: 'parallax-drift',
        palette: ['#06b6d4', '#6366f1', '#fb7185'],
        particleDensity: 100,
      },
      {
        id: 'scene-age-4',
        index: 4,
        title: 'Age 4 · Thrones & Time War',
        narration: 'Pantheons and star empires collide until Gallifrey and Skaro break the Web of Time.',
        visualPrompt: 'Spinning Gallifreyan chronometer seals tearing through temporal vortex storm',
        durationSec: 4,
        motif: 'time-vortex',
        cameraMotion: 'warp-tunnel',
        palette: ['#f59e0b', '#a855f7', '#22d3ee'],
        particleDensity: 140,
      },
      {
        id: 'scene-age-5',
        index: 5,
        title: 'Age 5 & Loop · The Manifold',
        narration: 'Wildcard humanity outlasts the gods, and the Downstreamers fold history back to Age 0.',
        visualPrompt: 'Aurora skyway unfolding into an infinite crystalline 4D manifold horizon',
        durationSec: 5,
        motif: 'manifold-loop',
        cameraMotion: 'dolly-in',
        palette: ['#22d3ee', '#34d399', '#e2e8f0'],
        particleDensity: 120,
      },
    ],
  },
  {
    id: 'time-war',
    label: 'The Last Great Time War',
    title: 'The Last Great Time War',
    style: 'cosmic-odyssey',
    prompt:
      'Gallifrey’s golden citadel burns under a million Dalek saucers. Time Lords rewrite Tuesdays while Skaro’s temporal fleets fracture the Web of Time until the Moment ends both empires.',
    scenes: [
      {
        id: 'tw-1',
        index: 0,
        title: 'Citadel Under Temporal Siege',
        narration: 'Beneath twin suns, Gallifrey’s transduction barriers buckle against a million Dalek saucers.',
        visualPrompt: 'Golden domes shielded by cyan energy lattices beneath descending saucer armadas',
        durationSec: 4,
        motif: 'time-vortex',
        cameraMotion: 'orbit-pan',
        palette: ['#f59e0b', '#ef4444', '#22d3ee'],
        particleDensity: 120,
      },
      {
        id: 'tw-2',
        index: 1,
        title: 'Shattered Web of Time',
        narration: 'Every casualty is unmade and remade across fractured Tuesdays as timelines collapse.',
        visualPrompt: 'Spiraling temporal rings snapping under chronon lightning',
        durationSec: 4,
        motif: 'fleet-battle',
        cameraMotion: 'warp-tunnel',
        palette: ['#a855f7', '#22d3ee', '#f59e0b'],
        particleDensity: 140,
      },
      {
        id: 'tw-3',
        index: 2,
        title: 'The Moment Locked in Time',
        narration: 'One decision seals the war in a single frozen instant across all dimensions.',
        visualPrompt: 'Luminous crystalline cube folding a burning galaxy into quiet stasis',
        durationSec: 4,
        motif: 'manifold-loop',
        cameraMotion: 'dolly-in',
        palette: ['#fde047', '#06b6d4', '#f8fafc'],
        particleDensity: 95,
      },
    ],
  },
  {
    id: 'forerunner-flood',
    label: 'Forerunner–Flood War',
    title: 'The Halo Array Protocol',
    style: 'cyberpunk-neon',
    prompt:
      'The Flood’s Gravemind consumes star roads forged by Precursors. Out of options, the Forerunners ignite the Halo Array across the Milky Way to reset the galaxy.',
    scenes: [
      {
        id: 'ff-1',
        index: 0,
        title: 'Corruption of the Star Roads',
        narration: 'Indestructible Precursor filaments twist crimson as the Gravemind’s logic plague spreads.',
        visualPrompt: 'Monumental orbital lattices turning toxic amber above fractured worlds',
        durationSec: 4,
        motif: 'overvoid-dream',
        cameraMotion: 'parallax-drift',
        palette: ['#10b981', '#eab308', '#ef4444'],
        particleDensity: 115,
      },
      {
        id: 'ff-2',
        index: 1,
        title: 'The Ark & Seven Rings',
        narration: 'Beyond the galactic rim, the Forerunners align seven silver Halo installations.',
        visualPrompt: 'Colossal ringed megastructure orbiting an extragalactic foundry',
        durationSec: 4,
        motif: 'halo-ring',
        cameraMotion: 'orbit-pan',
        palette: ['#06b6d4', '#3b82f6', '#e2e8f0'],
        particleDensity: 100,
      },
      {
        id: 'ff-3',
        index: 2,
        title: 'The Superluminal Pulse',
        narration: 'Harmonic cyan waves sweep 25,000 light-years, leaving Shield Worlds silent and clean.',
        visualPrompt: 'Expanding ring shockwaves illuminating dark spiral arms',
        durationSec: 4,
        motif: 'star-forge',
        cameraMotion: 'dolly-in',
        palette: ['#22d3ee', '#818cf8', '#f8fafc'],
        particleDensity: 130,
      },
    ],
  },
  {
    id: 'wildcard-cyber',
    label: 'Wildcard Humanity 2060',
    title: 'Wildcard Ascent Across the Stars',
    style: 'anime-sakuga',
    prompt:
      'Humanity’s smallest starships ignite warp drives above a neon orbital metropolis, turning sheer defiance into a beacon stronger than ancient gods.',
    scenes: [
      {
        id: 'wc-1',
        index: 0,
        title: 'Neon Orbital Launchpad',
        narration: 'From rain-lit megastructures, humanity prepares an impossible launch against cosmic odds.',
        visualPrompt: 'Vertical volumetric towers and rising plasma trails into low orbit',
        durationSec: 4,
        motif: 'cyber-metropolis',
        cameraMotion: 'parallax-drift',
        palette: ['#22d3ee', '#ec4899', '#a855f7'],
        particleDensity: 110,
      },
      {
        id: 'wc-2',
        index: 1,
        title: 'Aurora Breakthrough',
        narration: 'Against dying empires and elder deities, wildcard ingenuity tears open a new horizon.',
        visualPrompt: 'Sweeping emerald aurora ribbons framing accelerating interceptor silhouettes',
        durationSec: 4,
        motif: 'wildcard-aurora',
        cameraMotion: 'warp-tunnel',
        palette: ['#34d399', '#38bdf8', '#fde047'],
        particleDensity: 135,
      },
    ],
  },
];

export function inferMotifFromText(text: string, fallbackIndex: number): VisualMotifId {
  const lower = text.toLowerCase();
  if (/(overvoid|azathoth|outer god|endless|dream|abyss|void)/.test(lower)) {
    return 'overvoid-dream';
  }
  if (/(halo|ring|forerunner|precursor|ark|shield world)/.test(lower)) {
    return 'halo-ring';
  }
  if (/(time war|gallifrey|dalek|tardis|temporal|vortex|chronovore)/.test(lower)) {
    return 'time-vortex';
  }
  if (/(ainur|sing|forge|star|sun|titan|celestial|glind|kai)/.test(lower)) {
    return 'star-forge';
  }
  if (/(war|xeelee|photino|necron|zerg|protoss|tyranid|fleet|battle|reaper)/.test(lower)) {
    return 'fleet-battle';
  }
  if (/(manifold|downstreamer|loop|reconstruct|quantum|crystal)/.test(lower)) {
    return 'manifold-loop';
  }
  if (/(city|cyber|neon|tokyo|skyline|tower|metropolis)/.test(lower)) {
    return 'cyber-metropolis';
  }
  if (/(human|mutant|witcher|wildcard|aurora|defian)/.test(lower)) {
    return 'wildcard-aurora';
  }
  return VALID_MOTIFS[fallbackIndex % VALID_MOTIFS.length];
}

export function inferCameraMotion(motif: VisualMotifId, index: number): CameraMotionId {
  switch (motif) {
    case 'overvoid-dream':
      return 'dolly-in';
    case 'star-forge':
      return 'orbit-pan';
    case 'fleet-battle':
      return 'kinetic-shake';
    case 'halo-ring':
      return 'orbit-pan';
    case 'time-vortex':
      return 'warp-tunnel';
    case 'cyber-metropolis':
      return 'parallax-drift';
    case 'manifold-loop':
      return 'dolly-in';
    default:
      return VALID_CAMERA_MOTIONS[index % VALID_CAMERA_MOTIONS.length];
  }
}

export function getStylePalette(style: AnimationStyleId): [string, string, string] {
  const found = ANIMATION_STYLES.find((s) => s.id === style);
  return found ? found.defaultPalette : ['#06b6d4', '#6366f1', '#f59e0b'];
}

export function recalculateProjectDuration(scenes: readonly AnimationScene[]): number {
  return scenes.reduce((acc, s) => acc + Math.max(1, s.durationSec), 0);
}

export function compilePromptToStoryboard(
  prompt: string,
  style: AnimationStyleId = 'cosmic-odyssey',
  options?: {
    title?: string;
    aspectRatio?: AspectRatioId;
    fps?: 24 | 30 | 60;
    sceneDurationSec?: number;
  }
): AnimationProject {
  const cleanPrompt = prompt.trim() || ANIMATION_STORY_PRESETS[0].prompt;
  const aspectRatio = options?.aspectRatio || '16:9';
  const fps = options?.fps || 30;
  const defaultDuration = Math.max(2, Math.min(10, options?.sceneDurationSec || 4));
  const basePalette = getStylePalette(style);

  // Split user text into meaningful visual beats (paragraphs or sentences)
  const rawSegments = cleanPrompt
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const beats =
    rawSegments.length >= 2
      ? rawSegments.slice(0, 6)
      : [
          `Opening vision: ${cleanPrompt}`,
          `Escalation & kinetic motion: ${cleanPrompt}`,
          `Climactic reveal: ${cleanPrompt}`,
        ];

  const scenes: AnimationScene[] = beats.map((beat, idx) => {
    const motif = inferMotifFromText(beat, idx);
    const cameraMotion = inferCameraMotion(motif, idx);
    const cleanedTitleMatch = beat.match(/^([^:]{3,36}):\s*(.+)$/);
    const title = cleanedTitleMatch
      ? cleanedTitleMatch[1].trim()
      : `Scene ${String(idx + 1).padStart(2, '0')} · ${motif
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')}`;
    const narration = cleanedTitleMatch ? cleanedTitleMatch[2].trim() : beat;

    const palette: [string, string, string] =
      idx % 2 === 0
        ? basePalette
        : [basePalette[1], basePalette[2], basePalette[0]];

    return {
      id: `scene_${idx + 1}`,
      index: idx,
      title: title.slice(0, 48),
      narration: narration.slice(0, 180),
      visualPrompt: beat,
      durationSec: defaultDuration,
      motif,
      cameraMotion,
      palette,
      particleDensity: 90 + (idx % 4) * 15,
    };
  });

  const derivedTitle =
    options?.title?.trim() ||
    (cleanPrompt.length > 44 ? `${cleanPrompt.slice(0, 44).trim()}...` : cleanPrompt);

  return {
    id: `anim_${Date.now()}`,
    title: derivedTitle,
    sourcePrompt: cleanPrompt,
    style,
    aspectRatio,
    fps,
    scenes,
    totalDurationSec: recalculateProjectDuration(scenes),
    engineUsed: 'Deterministic Motion Compiler',
  };
}

export function getPlaybackStateAtTime(
  scenes: readonly AnimationScene[],
  timeSec: number
): PlaybackStateAtTime {
  if (scenes.length === 0) {
    const fallbackScene: AnimationScene = ANIMATION_STORY_PRESETS[0].scenes[0];
    return {
      sceneIndex: 0,
      scene: fallbackScene,
      sceneElapsedSec: 0,
      sceneProgress: 0,
      totalDurationSec: fallbackScene.durationSec,
      overallProgress: 0,
    };
  }

  const totalDurationSec = recalculateProjectDuration(scenes);
  const clamped = Math.max(0, Math.min(totalDurationSec, timeSec));

  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const dur = Math.max(1, s.durationSec);
    if (clamped <= cursor + dur || i === scenes.length - 1) {
      const elapsed = Math.max(0, Math.min(dur, clamped - cursor));
      return {
        sceneIndex: i,
        scene: s,
        sceneElapsedSec: elapsed,
        sceneProgress: Math.min(1, elapsed / dur),
        totalDurationSec,
        overallProgress: totalDurationSec > 0 ? Math.min(1, clamped / totalDurationSec) : 0,
      };
    }
    cursor += dur;
  }

  const last = scenes[scenes.length - 1];
  return {
    sceneIndex: scenes.length - 1,
    scene: last,
    sceneElapsedSec: last.durationSec,
    sceneProgress: 1,
    totalDurationSec,
    overallProgress: 1,
  };
}

export function formatAnimationTimecode(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe - Math.floor(safe)) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}
