export type CloudSubcollectionName = 'projects' | 'youtubeDrafts';

export interface CloudDeletionAdapter {
  /**
   * Fetch up to `pageSize` remaining document IDs for a user's subcollection.
   */
  listPageIds: (collectionName: CloudSubcollectionName, pageSize: number) => Promise<string[]>;
  /**
   * Atomically delete a batch of document IDs in a subcollection.
   */
  deleteBatchIds: (collectionName: CloudSubcollectionName, ids: string[]) => Promise<void>;
  /**
   * Delete the parent `/users/{uid}` profile document after all subcollections are empty.
   */
  deleteUserProfile: () => Promise<void>;
}

export interface CloudDeletionOptions {
  pageSize?: number;
  maxBatchSize?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  maxPagesPerCollection?: number;
  onProgress?: (progress: {
    collection: CloudSubcollectionName | 'profile';
    deletedSoFar: number;
  }) => void;
}

export interface CloudDeletionResult {
  projectsDeleted: number;
  draftsDeleted: number;
  profileDeleted: boolean;
  totalDeleted: number;
  pagesProcessed: number;
  completed: boolean;
}

export class IncompleteCloudDeletionError extends Error {
  readonly failedStage: CloudSubcollectionName | 'profile';
  readonly deletedBeforeFailure: number;

  constructor(message: string, failedStage: CloudSubcollectionName | 'profile', deletedBeforeFailure: number) {
    super(message);
    this.name = 'IncompleteCloudDeletionError';
    this.failedStage = failedStage;
    this.deletedBeforeFailure = deletedBeforeFailure;
  }
}

async function runWithRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number,
  retryDelayMs: number
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (err) {
      attempt += 1;
      if (attempt > maxRetries) {
        throw err;
      }
      if (retryDelayMs > 0) {
        const backoff = retryDelayMs * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, backoff));
      }
    }
  }
}

/**
 * Exhaustively enumerates and deletes every page of user subcollections
 * (`projects` and `youtubeDrafts`) with bounded batch commits and retries,
 * and deletes the parent user profile ONLY after all subcollections are confirmed empty.
 */
export async function deleteAllUserCloudDocuments(
  adapter: CloudDeletionAdapter,
  options: CloudDeletionOptions = {}
): Promise<CloudDeletionResult> {
  const pageSize = Math.max(1, Math.min(400, options.pageSize ?? 100));
  const maxBatchSize = Math.max(1, Math.min(400, options.maxBatchSize ?? 400));
  const maxRetries = Math.max(0, Math.min(5, options.maxRetries ?? 2));
  const retryDelayMs = Math.max(0, options.retryDelayMs ?? 150);
  const maxPagesPerCollection = Math.max(1, options.maxPagesPerCollection ?? 200);

  let projectsDeleted = 0;
  let draftsDeleted = 0;
  let pagesProcessed = 0;

  const collections: CloudSubcollectionName[] = ['projects', 'youtubeDrafts'];

  for (const colName of collections) {
    let collectionPages = 0;
    let previousPageSignature = '';

    while (true) {
      const ids = await runWithRetry(
        () => adapter.listPageIds(colName, pageSize),
        maxRetries,
        retryDelayMs
      ).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Unable to enumerate cloud documents';
        throw new IncompleteCloudDeletionError(
          `Failed while listing ${colName}: ${msg}`,
          colName,
          projectsDeleted + draftsDeleted
        );
      });

      if (ids.length === 0) {
        break;
      }

      collectionPages += 1;
      pagesProcessed += 1;

      const signature = ids.join(',');
      if (collectionPages > maxPagesPerCollection || (signature && signature === previousPageSignature)) {
        throw new IncompleteCloudDeletionError(
          `Cloud deletion stalled on ${colName}; profile preserved for safe retry.`,
          colName,
          projectsDeleted + draftsDeleted
        );
      }
      previousPageSignature = signature;

      for (let i = 0; i < ids.length; i += maxBatchSize) {
        const chunk = ids.slice(i, i + maxBatchSize);
        await runWithRetry(
          () => adapter.deleteBatchIds(colName, chunk),
          maxRetries,
          retryDelayMs
        ).catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Batch delete failed';
          throw new IncompleteCloudDeletionError(
            `Failed while deleting ${colName} batch: ${msg}`,
            colName,
            projectsDeleted + draftsDeleted
          );
        });

        if (colName === 'projects') {
          projectsDeleted += chunk.length;
        } else {
          draftsDeleted += chunk.length;
        }

        options.onProgress?.({
          collection: colName,
          deletedSoFar: projectsDeleted + draftsDeleted,
        });
      }
    }
  }

  // Delete parent profile ONLY after every subcollection page is confirmed drained
  await runWithRetry(
    () => adapter.deleteUserProfile(),
    maxRetries,
    retryDelayMs
  ).catch((err: unknown) => {
    const msg = err instanceof Error ? err.message : 'Profile deletion failed';
    throw new IncompleteCloudDeletionError(
      `Subcollections cleared, but failed deleting user profile: ${msg}`,
      'profile',
      projectsDeleted + draftsDeleted
    );
  });

  const totalDeleted = projectsDeleted + draftsDeleted + 1;
  options.onProgress?.({
    collection: 'profile',
    deletedSoFar: totalDeleted,
  });

  return {
    projectsDeleted,
    draftsDeleted,
    profileDeleted: true,
    totalDeleted,
    pagesProcessed,
    completed: true,
  };
}
