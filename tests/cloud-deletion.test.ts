import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CloudDeletionAdapter,
  IncompleteCloudDeletionError,
  deleteAllUserCloudDocuments,
} from '../src/utils/cloudDeletionEngine';

test('deleteAllUserCloudDocuments exhaustively deletes >50 projects and >30 drafts across multiple pages before deleting profile', async () => {
  const projects = new Set(Array.from({ length: 125 }, (_, i) => `proj_${i + 1}`));
  const drafts = new Set(Array.from({ length: 75 }, (_, i) => `draft_${i + 1}`));
  let profileDeleted = false;
  let profileDeletedWhenSubcollectionsEmpty = false;

  const adapter: CloudDeletionAdapter = {
    listPageIds: async (col, pageSize) => {
      const store = col === 'projects' ? projects : drafts;
      return Array.from(store).slice(0, pageSize);
    },
    deleteBatchIds: async (col, ids) => {
      const store = col === 'projects' ? projects : drafts;
      for (const id of ids) {
        store.delete(id);
      }
    },
    deleteUserProfile: async () => {
      profileDeletedWhenSubcollectionsEmpty = projects.size === 0 && drafts.size === 0;
      profileDeleted = true;
    },
  };

  const result = await deleteAllUserCloudDocuments(adapter, {
    pageSize: 30,
    maxBatchSize: 30,
    retryDelayMs: 0,
  });

  assert.equal(result.completed, true);
  assert.equal(result.projectsDeleted, 125);
  assert.equal(result.draftsDeleted, 75);
  assert.equal(result.profileDeleted, true);
  assert.equal(result.totalDeleted, 201);
  assert.equal(projects.size, 0);
  assert.equal(drafts.size, 0);
  assert.equal(profileDeleted, true);
  assert.equal(profileDeletedWhenSubcollectionsEmpty, true);
  assert.ok(result.pagesProcessed >= 8);
});

test('deleteAllUserCloudDocuments retries transient batch failures and completes cleanly', async () => {
  const projects = new Set(Array.from({ length: 12 }, (_, i) => `p_${i}`));
  const drafts = new Set(['d_1', 'd_2']);
  let failOnce = true;

  const adapter: CloudDeletionAdapter = {
    listPageIds: async (col, pageSize) =>
      Array.from(col === 'projects' ? projects : drafts).slice(0, pageSize),
    deleteBatchIds: async (col, ids) => {
      if (col === 'projects' && failOnce) {
        failOnce = false;
        throw new Error('Transient Firestore network hiccup');
      }
      const store = col === 'projects' ? projects : drafts;
      ids.forEach((id) => store.delete(id));
    },
    deleteUserProfile: async () => {},
  };

  const result = await deleteAllUserCloudDocuments(adapter, {
    pageSize: 5,
    maxRetries: 2,
    retryDelayMs: 0,
  });

  assert.equal(result.completed, true);
  assert.equal(result.projectsDeleted, 12);
  assert.equal(result.draftsDeleted, 2);
  assert.equal(projects.size, 0);
  assert.equal(drafts.size, 0);
});

test('deleteAllUserCloudDocuments preserves user profile when a subcollection fails unrecoverably so retries remain safe', async () => {
  const projects = new Set(Array.from({ length: 10 }, (_, i) => `p_${i}`));
  const drafts = new Set(['d_1', 'd_2', 'd_3']);
  let profileDeleted = false;

  const adapter: CloudDeletionAdapter = {
    listPageIds: async (col, pageSize) =>
      Array.from(col === 'projects' ? projects : drafts).slice(0, pageSize),
    deleteBatchIds: async (col, ids) => {
      if (col === 'youtubeDrafts') {
        throw new Error('Permission denied on draft batch');
      }
      ids.forEach((id) => projects.delete(id));
    },
    deleteUserProfile: async () => {
      profileDeleted = true;
    },
  };

  await assert.rejects(
    deleteAllUserCloudDocuments(adapter, {
      pageSize: 10,
      maxRetries: 1,
      retryDelayMs: 0,
    }),
    (err: unknown) => {
      assert.ok(err instanceof IncompleteCloudDeletionError);
      assert.equal(err.failedStage, 'youtubeDrafts');
      assert.equal(err.deletedBeforeFailure, 10);
      return true;
    }
  );

  assert.equal(profileDeleted, false);
  assert.equal(drafts.size, 3);
});
