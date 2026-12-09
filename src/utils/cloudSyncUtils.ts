export type StudioProjectKind = 'meme' | 'animation' | 'cinema';

export interface CloudStudioProjectInput {
  id?: string;
  ownerId: string;
  kind: StudioProjectKind;
  title: string;
  summary: string;
  templateId?: string;
  tags?: string[];
  payload: Record<string, unknown>;
}

export interface SanitizedCloudProject {
  id: string;
  ownerId: string;
  kind: StudioProjectKind;
  title: string;
  summary: string;
  templateId?: string;
  tags: string[];
  payload: Record<string, unknown>;
}

export interface CloudYouTubeDraftInput {
  id?: string;
  ownerId: string;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  privacyStatus: 'private' | 'unlisted' | 'public';
}

export interface SanitizedYouTubeDraft {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  privacyStatus: 'private' | 'unlisted' | 'public';
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIRESTORE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_ID_LENGTH = 128;
export const MAX_PROJECT_TITLE_LENGTH = 120;
export const MAX_PROJECT_SUMMARY_LENGTH = 400;
export const MAX_PROJECT_TAGS = 10;
export const MAX_TAG_LENGTH = 64;
export const MAX_YT_TITLE_LENGTH = 100;
export const MAX_YT_DESCRIPTION_LENGTH = 5000;
export const MAX_YT_TAGS = 30;
export const MAX_PAYLOAD_KEYS = 32;

export function sanitizeFirestoreId(raw: string | undefined, prefix: string): string {
  const cleaned = (raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, MAX_ID_LENGTH);
  if (cleaned.length > 0 && FIRESTORE_ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${randomSuffix}`.slice(0, MAX_ID_LENGTH);
}

/**
 * Recursively strips raw data:image / data:video / data:audio base64 blobs so
 * Firestore project documents remain compact (well under 1 MiB) and quota-efficient.
 */
export function stripLargeMediaBlobs(value: unknown, depth = 0): unknown {
  if (depth > 5) return null;
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') || value.startsWith('data:video/') || value.startsWith('data:audio/')) {
      return value.length > 512 ? '[local-media-omitted-from-cloud]' : value;
    }
    return value.slice(0, 1200);
  }
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 24).map((item) => stripLargeMediaBlobs(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>).slice(0, MAX_PAYLOAD_KEYS);
    for (const [k, v] of entries) {
      if (v === undefined) continue;
      out[k.slice(0, 64)] = stripLargeMediaBlobs(v, depth + 1);
    }
    return out;
  }
  return null;
}

export function sanitizeStudioProjectForCloud(input: CloudStudioProjectInput): SanitizedCloudProject {
  const id = sanitizeFirestoreId(input.id, input.kind);
  const ownerId = sanitizeFirestoreId(input.ownerId, 'user');
  const kind: StudioProjectKind =
    input.kind === 'animation' || input.kind === 'cinema' ? input.kind : 'meme';
  const title = (input.title || 'Untitled Studio Project').trim().slice(0, MAX_PROJECT_TITLE_LENGTH) || 'Untitled';
  const summary = (input.summary || '').trim().slice(0, MAX_PROJECT_SUMMARY_LENGTH);
  const tags = Array.isArray(input.tags)
    ? input.tags
        .map((t) => String(t).trim().slice(0, MAX_TAG_LENGTH))
        .filter((t) => t.length > 0)
        .slice(0, MAX_PROJECT_TAGS)
    : [];

  const sanitizedPayload = stripLargeMediaBlobs(input.payload || {}) as Record<string, unknown>;

  const result: SanitizedCloudProject = {
    id,
    ownerId,
    kind,
    title,
    summary,
    tags,
    payload: sanitizedPayload,
  };

  if (input.templateId && input.templateId.trim()) {
    result.templateId = input.templateId.trim().slice(0, MAX_ID_LENGTH);
  }

  return result;
}

export function sanitizeYouTubeDraftForCloud(input: CloudYouTubeDraftInput): SanitizedYouTubeDraft {
  const id = sanitizeFirestoreId(input.id, 'ytdraft');
  const ownerId = sanitizeFirestoreId(input.ownerId, 'user');
  const title = (input.title || 'Untitled Video Draft').trim().slice(0, MAX_YT_TITLE_LENGTH) || 'Untitled Draft';
  const description = (input.description || '').trim().slice(0, MAX_YT_DESCRIPTION_LENGTH);
  const tags = Array.isArray(input.tags)
    ? input.tags
        .map((t) => String(t).trim().slice(0, MAX_TAG_LENGTH))
        .filter((t) => t.length > 0)
        .slice(0, MAX_YT_TAGS)
    : [];
  const categoryId = (input.categoryId || '23').trim().slice(0, 10) || '23';
  const privacyStatus =
    input.privacyStatus === 'public' || input.privacyStatus === 'unlisted'
      ? input.privacyStatus
      : 'private';

  return {
    id,
    ownerId,
    title,
    description,
    tags,
    categoryId,
    privacyStatus,
  };
}

export const STUDIO_LOCAL_STORAGE_KEYS = [
  'memeforge_subscription',
  'memeforge_meme_draft',
  'memeforge_snapshots',
  'memeforge_unlocked_templates',
  'memeforge_transactions',
  'memeforge_cloud_cache',
] as const;

export function clearLocalStudioData(storage: Pick<Storage, 'removeItem'>): number {
  let removed = 0;
  for (const key of STUDIO_LOCAL_STORAGE_KEYS) {
    storage.removeItem(key);
    removed += 1;
  }
  return removed;
}
