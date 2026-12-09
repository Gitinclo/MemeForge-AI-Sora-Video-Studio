/**
 * Runtime Firestore Security Rules Authorization Test Suite
 * Executed against the real Firebase Firestore Emulator in CI:
 *   firebase emulators:exec --only firestore "node --test tests/firestore-rules.emulator.test.mjs"
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
const PROJECT_ID = 'memeforge-rules-test';
const BASE_DOC_URL = `http://${EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function createEmulatorJwt({ uid, email, emailVerified = true }) {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      sub: uid,
      user_id: uid,
      email,
      email_verified: emailVerified,
      iat: Math.floor(Date.now() / 1000) - 5,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  return `${header}.${payload}.`;
}

async function firestoreCommit({ token, writes }) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${BASE_DOC_URL}:commit`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ writes }),
  });
}

async function firestoreGet({ token, docPath }) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${BASE_DOC_URL}/${docPath}`, { method: 'GET', headers });
}

test('Emulator: unauthenticated and unverified writes are denied; verified free profile succeeds', async () => {
  const uid = 'alice_verified';
  const docName = `projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}`;

  // 1. Unauthenticated read -> 403
  const unauthGet = await firestoreGet({ token: null, docPath: `users/${uid}` });
  assert.equal(unauthGet.status, 403);

  // 2. Unverified email user create -> 403
  const unverifiedToken = createEmulatorJwt({ uid, email: 'alice@example.com', emailVerified: false });
  const unverifiedCreate = await firestoreCommit({
    token: unverifiedToken,
    writes: [
      {
        update: {
          name: docName,
          fields: {
            uid: { stringValue: uid },
            displayName: { stringValue: 'Alice' },
            email: { stringValue: 'alice@example.com' },
            activePlan: { stringValue: 'free' },
          },
        },
        updateTransforms: [
          { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
        currentDocument: { exists: false },
      },
    ],
  });
  assert.equal(unverifiedCreate.status, 403);

  // 3. Verified user attempting to self-assign company_team on create -> 403
  const aliceToken = createEmulatorJwt({ uid, email: 'alice@example.com', emailVerified: true });
  const escalateCreate = await firestoreCommit({
    token: aliceToken,
    writes: [
      {
        update: {
          name: docName,
          fields: {
            uid: { stringValue: uid },
            displayName: { stringValue: 'Alice' },
            email: { stringValue: 'alice@example.com' },
            activePlan: { stringValue: 'company_team' },
          },
        },
        updateTransforms: [
          { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
        currentDocument: { exists: false },
      },
    ],
  });
  assert.equal(escalateCreate.status, 403);

  // 4. Verified user creating free profile -> 200
  const validCreate = await firestoreCommit({
    token: aliceToken,
    writes: [
      {
        update: {
          name: docName,
          fields: {
            uid: { stringValue: uid },
            displayName: { stringValue: 'Alice' },
            email: { stringValue: 'alice@example.com' },
            activePlan: { stringValue: 'free' },
          },
        },
        updateTransforms: [
          { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
        currentDocument: { exists: false },
      },
    ],
  });
  assert.equal(validCreate.status, 200);

  // 5. Verified user attempting to self-upgrade activePlan on update -> 403
  const escalateUpdate = await firestoreCommit({
    token: aliceToken,
    writes: [
      {
        update: {
          name: docName,
          fields: {
            activePlan: { stringValue: 'company_team' },
          },
        },
        updateMask: { fieldPaths: ['activePlan'] },
        updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: true },
      },
    ],
  });
  assert.equal(escalateUpdate.status, 403);

  // 6. Cross-user read by Bob -> 403
  const bobToken = createEmulatorJwt({ uid: 'bob_other', email: 'bob@example.com', emailVerified: true });
  const crossUserRead = await firestoreGet({ token: bobToken, docPath: `users/${uid}` });
  assert.equal(crossUserRead.status, 403);
});
