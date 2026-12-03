# Security Specification — KurdLink Public Bio Platform

## 1. Data Invariants
1. **Unique Handle Ownership**: Every `/pages/{handle}` document ID must match `^[a-z0-9_-]{3,32}$` and equal `data.handle`. Only the authenticated verified user whose UID equals `ownerId` can update or delete the page.
2. **Public Visibility Boundary**: Unauthenticated visitors can only `get` or `list` `/pages/{handle}` documents where `resource.data.isPublished == true`. Draft pages (`isPublished == false`) are readable strictly by `ownerId` or `isAdmin()`.
3. **PII Isolation**: Private user account documents at `/users/{userId}` (containing auth email and account metadata) are strictly isolated to `request.auth.uid == userId` and cannot be read or listed by any other user.
4. **Privilege Escalation Prevention**: Regular users must always create pages with `verified == false` and cannot modify `verified`, `ownerId`, `handle`, or `createdAt` on update. Only a verified admin can toggle `verified`.
5. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
6. **Bounded Storage & Array Guard**: Every string field enforces strict `.size()` bounds. `blocks` list is capped at `<= 30` items and verifies element map shape when non-empty.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Create**: User A tries to create `/pages/karwan` with `ownerId: "user-B"`.
2. **Self-Verification Escalation**: Non-admin user creates `/pages/mybrand` with `verified: true`.
3. **Shadow Field Injection (Ghost Field)**: User creates or updates `/pages/mybrand` with an unexpected field `isSuperAdmin: true`.
4. **Update Owner Hijack**: User A updates `/pages/mybrand` attempting to change `ownerId` to `"user-B"`.
5. **Handle Mismatch Poisoning**: User creates `/pages/real-handle` with `data.handle: "fake-handle"`.
6. **Oversized Document ID Poisoning**: Attacker attempts `get` or `create` on `/pages/` with a 200-char ID or invalid characters (`../admin`).
7. **Client Timestamp Forgery**: User creates `/pages/mybrand` with a forged `createdAt` not equal to `request.time`.
8. **Draft Page Data Leak**: Unauthenticated visitor or User B attempts `get` on User A's page where `isPublished == false`.
9. **PII Cross-User Read**: User B attempts `get` on `/users/user-A`.
10. **Unverified Email Write Spoof**: User with `email_verified: false` (even with admin email string) attempts to write `/pages/mybrand` or toggle `verified`.
11. **Value Poisoning on Allowed Update Field**: Owner updates `displayName` to an integer `12345` or a 500-char string exceeding `maxLength: 80`.
12. **Unbounded Array Resource Exhaustion**: Owner attempts to write `blocks` with 31+ entries or a non-map entry `[123]`.
