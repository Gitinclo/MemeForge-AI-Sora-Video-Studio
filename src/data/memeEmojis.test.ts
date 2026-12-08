import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  MEME_EMOJIS,
  MEME_EMOJI_CATEGORIES,
  filterMemeEmojis,
  updateRecentEmojis,
} from './memeEmojis.ts';

describe('memeEmojis catalog and filtering', () => {
  test('catalog contains at least 30 curated meme emojis across all non-All categories', () => {
    assert.ok(MEME_EMOJIS.length >= 30);
    const categoriesWithItems = new Set(MEME_EMOJIS.map((item) => item.category));
    for (const cat of MEME_EMOJI_CATEGORIES) {
      if (cat === 'All') continue;
      assert.ok(categoriesWithItems.has(cat), `Missing emojis for category ${cat}`);
    }
  });

  test('filterMemeEmojis filters by category and keyword/emoji query', () => {
    const allItems = filterMemeEmojis('All', '');
    assert.strictEqual(allItems.length, MEME_EMOJIS.length);

    const stonksItems = filterMemeEmojis('Stonks & Crypto', '');
    assert.ok(stonksItems.length >= 5);
    assert.ok(stonksItems.every((i) => i.category === 'Stonks & Crypto'));

    const skullSearch = filterMemeEmojis('All', 'bruh');
    assert.ok(skullSearch.some((i) => i.id === 'skull'));

    const directEmojiSearch = filterMemeEmojis('All', '🤡');
    assert.strictEqual(directEmojiSearch.length, 1);
    assert.strictEqual(directEmojiSearch[0].id, 'clown');
  });

  test('updateRecentEmojis deduplicates and caps recent list cleanly', () => {
    const initial = ['skull', 'fire', 'clown'];
    const moved = updateRecentEmojis(initial, 'clown', 3);
    assert.deepStrictEqual(moved, ['clown', 'skull', 'fire']);

    const capped = updateRecentEmojis(moved, 'rocket', 3);
    assert.deepStrictEqual(capped, ['rocket', 'clown', 'skull']);
  });
});
