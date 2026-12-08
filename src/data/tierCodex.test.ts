import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIVE_TIER_INSTALLMENTS,
  SPECIES_CODEX_100,
  buildSpeciesQuantumPrompt,
  filterSpeciesCodex,
} from './tierCodex';

test('FIVE_TIER_INSTALLMENTS includes all 5 tiers with structured sections', () => {
  assert.equal(FIVE_TIER_INSTALLMENTS.length, 5);
  const tiers = FIVE_TIER_INSTALLMENTS.map((i) => i.tier);
  assert.deepEqual(tiers, [1, 2, 3, 4, 5]);
  for (const inst of FIVE_TIER_INSTALLMENTS) {
    assert.ok(inst.sections.length >= 5, `Tier ${inst.tier} should have >= 5 sections`);
    for (const sec of inst.sections) {
      assert.ok(sec.body.length > 40);
      assert.ok(sec.cinematicPrompt.length > 20);
    }
  }
});

test('SPECIES_CODEX_100 contains 100 unique ranks (20 per tier across Tiers 1-5)', () => {
  assert.equal(SPECIES_CODEX_100.length, 100);
  const ranks = SPECIES_CODEX_100.map((s) => s.rank);
  assert.equal(new Set(ranks).size, 100);
  assert.equal(ranks[0], 1);
  assert.equal(ranks[99], 100);

  for (const tier of [1, 2, 3, 4, 5] as const) {
    const count = SPECIES_CODEX_100.filter((s) => s.tier === tier).length;
    assert.equal(count, 20, `Tier ${tier} should have exactly 20 species`);
  }
});

test('filterSpeciesCodex filters accurately by tier and search query', () => {
  const tier2 = filterSpeciesCodex(2, '');
  assert.equal(tier2.length, 20);
  assert.ok(tier2.every((s) => s.tier === 2));

  const daleks = filterSpeciesCodex('all', 'Dalek');
  assert.equal(daleks.length, 1);
  assert.equal(daleks[0].rank, 24);

  const warhammer = filterSpeciesCodex(5, 'Warhammer');
  assert.equal(warhammer.length, 3);
});

test('buildSpeciesQuantumPrompt builds descriptive scene prompt for a species', () => {
  const prompt = buildSpeciesQuantumPrompt(SPECIES_CODEX_100[2]); // The Endless
  assert.ok(prompt.includes('Tier 1 Showcase'));
  assert.ok(prompt.includes('The Endless'));
  assert.ok(prompt.includes('DC / Vertigo'));
});
