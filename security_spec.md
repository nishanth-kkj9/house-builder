# Security Specification — Timber & Mortar Cloud Persistence

## 1. Data Invariants
1. **Owner-Only Profile Isolation**: `/users/{userId}` documents contain user email/display metadata and may only be read (`get`), created, or updated by the verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`). Collection `list` on `/users` is denied.
2. **Master Gate on Subcollections**: `/users/{userId}/projects/{projectId}` requires the parent `/users/{userId}` document to exist (`exists(...)`) and belong to the authenticated verified user.
3. **Strict Path & Payload ID Integrity**: Document IDs (`userId`, `projectId`) and entity references (`uid`, `ownerId`, `id`) must match `^[a-zA-Z0-9_-]+$` and stay within strict length bounds (`<= 64` or `<= 128`).
4. **No Shadow Fields & Native Storage**: Every document write requires exact key validation (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) and stores `placements` as a bounded native list (`<= 2500`), never as arbitrary unvalidated blobs.
5. **Temporal & Immutable Integrity**: `createdAt`, `uid`, `ownerId`, `id`, and `isAutosave` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
6. **Rule-Enforced List Queries**: `allow list` on `/users/{userId}/projects` evaluates `resource.data.ownerId == request.auth.uid` directly in rules rather than trusting client-side filtering.

7. **Value & Enum Bounds**: `schemaVersion` must be integer `1..100`, `activeStory` and `maxStory` `1..8`, `budget <= 10000000`, `selectedStyle` in `['linen', 'sage', 'slate', 'terracotta']`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Write**: Creating `/users/u1/projects/p1` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Writing with `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
3. **Cross-Tenant Read/Write**: User `u2` reading or writing `/users/u1/projects/p1` -> `PERMISSION_DENIED`.
4. **Owner Spoofing on Create**: User `u1` creating `/users/u1/projects/p1` with `ownerId: "u2"` -> `PERMISSION_DENIED`.
5. **Blanket User List Scraping**: Listing `/users` as any signed-in user -> `PERMISSION_DENIED`.
6. **Shadow Ghost Field Injection**: Creating/updating a project with extra key `isVerified: true` or `role: "admin"` -> `PERMISSION_DENIED`.
7. **Orphaned Subcollection Write**: Creating `/users/u1/projects/p1` when `/users/u1` does not exist -> `PERMISSION_DENIED`.
8. **Path ID Poisoning**: Creating `/users/u1/projects/` with a 200-char or symbol-laden `projectId` (`p1$bad`) -> `PERMISSION_DENIED`.
9. **Immutable Field Mutation**: Updating `createdAt`, `ownerId`, or `isAutosave` on an existing project -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Setting `updatedAt` to a past or future client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
11. **Value & Enum Poisoning**: Setting `selectedStyle: "neon"`, `schemaVersion: 999`, `activeStory: 99`, `name: ""`, or 2600 placements -> `PERMISSION_DENIED`.
12. **Array Element Poisoning**: Passing `placements: ["not-a-map"]` -> `PERMISSION_DENIED`.
