import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATION_STORY_PRESETS,
  compilePromptToStoryboard,
  formatAnimationTimecode,
  getPlaybackStateAtTime,
  inferMotifFromText,
  recalculateProjectDuration,
} from './textToAnimationEngine';

test('ANIMATION_STORY_PRESETS includes 5-Age Master Chronicle and war threads', () => {
  assert.ok(ANIMATION_STORY_PRESETS.length >= 4);
  const master = ANIMATION_STORY_PRESETS.find((p) => p.id === 'master-timeline');
  assert.ok(master, 'Expected master-timeline preset');
  assert.equal(master.scenes.length, 6);
  assert.equal(recalculateProjectDuration(master.scenes), 25);
});

test('inferMotifFromText maps cosmic and sci-fi keywords to distinct visual motifs', () => {
  assert.equal(inferMotifFromText('The Overvoid dreams Azathoth awake', 0), 'overvoid-dream');
  assert.equal(inferMotifFromText('Forerunners fire the Halo Array across space', 1), 'halo-ring');
  assert.equal(inferMotifFromText('Daleks breach the Time War vortex around Gallifrey', 2), 'time-vortex');
  assert.equal(inferMotifFromText('Downstreamers fold the manifold loop back to origin', 3), 'manifold-loop');
});

test('compilePromptToStoryboard converts multi-sentence text into multi-scene animation project', () => {
  const prompt =
    'Age 0: The Overvoid sleeps. Age 1: The Ainur sing stars into flame. Age 4: Dalek fleets tear the Time Vortex.';
  const project = compilePromptToStoryboard(prompt, 'anime-sakuga', {
    aspectRatio: '16:9',
    fps: 60,
    sceneDurationSec: 5,
  });

  assert.equal(project.scenes.length, 3);
  assert.equal(project.fps, 60);
  assert.equal(project.totalDurationSec, 15);
  assert.equal(project.scenes[0].motif, 'overvoid-dream');
  assert.equal(project.scenes[1].motif, 'star-forge');
  assert.equal(project.scenes[2].motif, 'time-vortex');
});

test('getPlaybackStateAtTime and formatAnimationTimecode track timeline boundaries cleanly', () => {
  const scenes = ANIMATION_STORY_PRESETS[0].scenes; // 4,4,4,4,4,5 => 25s total

  const start = getPlaybackStateAtTime(scenes, -2);
  assert.equal(start.sceneIndex, 0);
  assert.equal(start.sceneProgress, 0);

  const mid = getPlaybackStateAtTime(scenes, 6); // 2s into Scene 1 (4s duration)
  assert.equal(mid.sceneIndex, 1);
  assert.equal(mid.sceneElapsedSec, 2);
  assert.equal(mid.sceneProgress, 0.5);

  const end = getPlaybackStateAtTime(scenes, 999);
  assert.equal(end.sceneIndex, 5);
  assert.equal(end.overallProgress, 1);

  assert.equal(formatAnimationTimecode(65.4), '01:05.4');
});
