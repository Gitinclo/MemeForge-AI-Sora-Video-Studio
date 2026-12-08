import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  UNIFIED_TIMELINE_AGES,
  WAR_THREAD_EXPANSIONS,
  TIME_WAR_FALLBACK_MARKDOWN,
  CHRONICLE_SOURCE_PATH,
  parseChronicleMarkdown,
  buildQuantumScenePrompt,
} from './unifiedTimeline';

test('UNIFIED_TIMELINE_AGES spans Age 0 through Age 5 plus The Loop', () => {
  assert.equal(UNIFIED_TIMELINE_AGES.length, 7);
  assert.equal(UNIFIED_TIMELINE_AGES[0].eraLabel, 'Age 0');
  assert.equal(UNIFIED_TIMELINE_AGES[0].title, 'Before Time');
  assert.equal(UNIFIED_TIMELINE_AGES[6].eraLabel, 'The Loop');
  assert.ok(UNIFIED_TIMELINE_AGES[6].entities.includes('The Downstreamers'));
});

test('WAR_THREAD_EXPANSIONS includes all 4 crossover war threads', () => {
  const ids = WAR_THREAD_EXPANSIONS.map((t) => t.id);
  assert.deepEqual(ids, ['time-war', 'forerunner-flood', 'urgrund-war', 'zerg-protoss']);
  for (const thread of WAR_THREAD_EXPANSIONS) {
    assert.ok(thread.acts.length >= 3);
    assert.ok(thread.cinematicPrompt.length > 20);
  }
});

test('parseChronicleMarkdown parses the attached markdown chronicle accurately', () => {
  const diskPath = path.resolve(process.cwd(), 'public', CHRONICLE_SOURCE_PATH.replace(/^\//, ''));
  const raw = fs.existsSync(diskPath)
    ? fs.readFileSync(diskPath, 'utf-8')
    : TIME_WAR_FALLBACK_MARKDOWN;

  const parsed = parseChronicleMarkdown(raw);
  assert.equal(parsed.title, 'The Last Great Time War');
  assert.equal(parsed.subtitle, 'A crossover chronicle from the Unified Timeline');
  assert.equal(parsed.chapters.length, 7);
  assert.equal(parsed.chapters[0].roman, 'I');
  assert.equal(parsed.chapters[0].title, 'The Quiet Before');
  assert.equal(parsed.chapters[6].roman, 'VII');
  assert.equal(parsed.chapters[6].title, 'The Echo');
  assert.ok(parsed.epilogueNote.includes('Forerunner–Flood war'));
});

test('buildQuantumScenePrompt formats subject and cinematic prompt cleanly', () => {
  const out = buildQuantumScenePrompt('Age 2: The Deep Wars', 'Xeelee nightfighters warping');
  assert.equal(out, 'Age 2: The Deep Wars — Xeelee nightfighters warping');
});
