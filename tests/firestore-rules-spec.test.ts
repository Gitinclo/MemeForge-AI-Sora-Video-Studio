import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeFirestoreId,
  sanitizeStudioProjectForCloud,
  sanitizeYouTubeDraftForCloud,
  stripLargeMediaBlobs,
  clearLocalStudioData,
  MAX_PROJECT_TITLE_LENGTH,
  MAX_PROJECT_TAGS,
  MAX_YT_TAGS,
} from '../src/utils/cloudSyncUtils';

test('Firestore rules enforce Eight Pillars invariants AND lock activePlan against client escalation', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rules = fs.readFileSync(rulesPath, 'utf-8');

  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /function isValidId\(id\)/);
  assert.match(rules, /function isValidUserProfile\(data, userId\)/);
  assert.match(rules, /function isValidStudioProject\(data, userId, projectId\)/);
  assert.match(rules, /function isValidYouTubeDraft\(data, userId, draftId\)/);
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rules, /allow list: if isValidId\(userId\) && isOwner\(userId\) && resource\.data\.ownerId == request\.auth\.uid/);

  // Audit Finding #2: activePlan MUST be locked to 'free' on create and immutable on update
  assert.match(rules, /incoming\(\)\.activePlan == 'free'/);
  assert.match(rules, /incoming\(\)\.activePlan == existing\(\)\.activePlan/);
  assert.match(
    rules,
    /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(\['displayName', 'photoURL', 'updatedAt'\]\)/
  );
  assert.doesNotMatch(
    rules,
    /affectedKeys\(\)\.hasOnly\(\[[^\]]*'activePlan'[^\]]*\]\)/
  );
});

test('cloudSyncUtils strips large base64 blobs and enforces blueprint bounds', () => {
  const hugeImage = 'data:image/png;base64,' + 'A'.repeat(2000);
  const sanitized = sanitizeStudioProjectForCloud({
    id: 'bad id!!$$$',
    ownerId: 'user_123',
    kind: 'meme',
    title: 'X'.repeat(300),
    summary: 'Y'.repeat(600),
    tags: Array.from({ length: 20 }, (_, i) => `tag_${i}`),
    payload: { imageSrc: hugeImage, layers: [{ text: 'Hello' }] },
  });

  assert.match(sanitized.id, /^[a-zA-Z0-9_-]+$/);
  assert.equal(sanitized.title.length, MAX_PROJECT_TITLE_LENGTH);
  assert.equal(sanitized.tags.length, MAX_PROJECT_TAGS);
  assert.equal(sanitized.payload.imageSrc, '[local-media-omitted-from-cloud]');
  assert.equal(stripLargeMediaBlobs(hugeImage), '[local-media-omitted-from-cloud]');
});

test('sanitizeYouTubeDraftForCloud caps tags and normalizes privacyStatus', () => {
  const draft = sanitizeYouTubeDraftForCloud({
    ownerId: 'uid_42',
    title: 'Viral Clip',
    description: 'Desc',
    tags: Array.from({ length: 45 }, (_, i) => `k${i}`),
    categoryId: '23',
    privacyStatus: 'public',
  });

  assert.equal(draft.tags.length, MAX_YT_TAGS);
  assert.equal(draft.privacyStatus, 'public');
  assert.match(sanitizeFirestoreId('', 'yt'), /^yt_/);
});

test('clearLocalStudioData wipes all registered studio localStorage keys', () => {
  const removed: string[] = [];
  const count = clearLocalStudioData({
    removeItem: (k: string) => removed.push(k),
  });
  assert.ok(count >= 5);
  assert.equal(removed.length, count);
});
