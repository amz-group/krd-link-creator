/**
 * Security Rules Specification & Verification Matrix for KurdLink (/pages, /users, /admins).
 * Maps every Dirty Dozen adversarial payload from security_spec.md to its expected PERMISSION_DENIED outcome.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
  enforcingGuard: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/pages/karwan-media',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { handle: 'karwan-media', ownerId: 'user-B', verified: false },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'incoming().ownerId == request.auth.uid',
  },
  {
    id: 2,
    name: 'Self-Verification Escalation',
    operation: 'create',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { handle: 'mybrand', ownerId: 'user-A', verified: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: '(incoming().verified == false || isAdmin())',
  },
  {
    id: 3,
    name: 'Shadow Field Injection (Ghost Field)',
    operation: 'update',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { isSuperAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isValidBioPage().keys().hasOnly(...) & affectedKeys().hasOnly(...)',
  },
  {
    id: 4,
    name: 'Update Owner Hijack',
    operation: 'update',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { ownerId: 'user-B' },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'incoming().ownerId == existing().ownerId',
  },
  {
    id: 5,
    name: 'Handle Mismatch Poisoning',
    operation: 'create',
    path: '/pages/real-handle',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { handle: 'fake-handle', ownerId: 'user-A' },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'data.handle == handle',
  },
  {
    id: 6,
    name: 'Oversized / Invalid Document ID Poisoning',
    operation: 'create',
    path: '/pages/' + 'a'.repeat(140),
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isValidHandle(handle)',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'incoming().createdAt == request.time',
  },
  {
    id: 8,
    name: 'Draft Page Data Leak to Stranger',
    operation: 'get',
    path: '/pages/private-draft',
    auth: { uid: 'user-B', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'existing().isPublished == true || isOwner(existing().ownerId)',
  },
  {
    id: 9,
    name: 'PII Cross-User Account Read',
    operation: 'get',
    path: '/users/user-A',
    auth: { uid: 'user-B', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isOwner(userId)',
  },
  {
    id: 10,
    name: 'Unverified Email Admin Spoof',
    operation: 'update',
    path: '/pages/mybrand',
    auth: { uid: 'attacker', email: 'muhammadbarzan889@gmail.com', email_verified: false },
    payload: { verified: true },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 11,
    name: 'Value Poisoning on Allowed Update Field',
    operation: 'update',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { displayName: 'x'.repeat(250) },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isValidBioPage(): data.displayName.size() <= 80',
  },
  {
    id: 12,
    name: 'Unbounded Array Resource Exhaustion',
    operation: 'update',
    path: '/pages/mybrand',
    auth: { uid: 'user-A', email: 'a@example.com', email_verified: true },
    payload: { blocks: Array.from({ length: 35 }, (_, i) => ({ id: `b-${i}` })) },
    expected: 'PERMISSION_DENIED',
    enforcingGuard: 'isValidBlocksList(): blocks.size() <= 30',
  },
];
