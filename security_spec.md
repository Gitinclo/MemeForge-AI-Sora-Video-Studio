# MemeForge Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths in `/databases/{database}/documents` are denied (`allow read, write: if false`).
2. **PII Isolation**: `/users/{userId}` contains `email` and `displayName` and is strictly readable/writable only by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
3. **Master Gate & Parent Existence**: Every subcollection write under `/users/{userId}/projects/{projectId}` and `/users/{userId}/youtubeDrafts/{draftId}` verifies parent `/users/{userId}` ownership via `exists(/databases/$(database)/documents/users/$(userId))`.
4. **Immutable Ownership & Timestamps**: `ownerId`, `id`, and `createdAt` cannot change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create and update.
5. **Strict Key & Size Guards**: Every document enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, `isValidId()` on single-doc paths, `.size()` bounds on all strings, and bounded arrays with first-element type validation.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated Read** on `/users/u1` → `PERMISSION_DENIED`
2. **Unverified Email Write** (`email_verified: false`) on `/users/u1` → `PERMISSION_DENIED`
3. **Cross-User PII Read** (`auth.uid = u2` reading `/users/u1`) → `PERMISSION_DENIED`
4. **Shadow Field Injection** (`isAdmin: true`) on `/users/u1` create → `PERMISSION_DENIED`
5. **Identity Spoofing** (`ownerId: "victim"` while `auth.uid = "attacker"`) on `/users/attacker/projects/p1` → `PERMISSION_DENIED`
6. **ID Poisoning** (`projectId` > 128 chars or containing `$` / spaces) → `PERMISSION_DENIED`
7. **Orphaned Subcollection Write** creating `/users/u1/projects/p1` without existing `/users/u1` parent → `PERMISSION_DENIED`
8. **Timestamp Forgery** (`createdAt` client-supplied past date instead of `request.time`) → `PERMISSION_DENIED`
9. **Immutable Field Mutation** changing `ownerId` or `createdAt` on project update → `PERMISSION_DENIED`
10. **Oversized String / Resource Poisoning** (`title.size() > 120` or `summary.size() > 400`) → `PERMISSION_DENIED`
11. **Unbounded / Wrong-Type Array** (`tags.size() > 10` on projects or `tags: [123]` non-string element) → `PERMISSION_DENIED`
12. **Invalid Enum Value** (`kind: "malware"` or `privacyStatus: "leaked"`) → `PERMISSION_DENIED`
13. **Plan Self-Escalation on Create** (`activePlan: "company_team"` on `/users/u1` create) → `PERMISSION_DENIED`
14. **Plan Self-Upgrade on Update** (changing `activePlan` from `"free"` to `"india_pro"` or `"company_team"` on `/users/u1` update) → `PERMISSION_DENIED`
