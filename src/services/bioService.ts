import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BioBlock, BioProfile, QuickContact } from '../types/bio';

export const HANDLE_REGEX = /^[a-z0-9_-]{3,32}$/;

const VALID_CATEGORIES = new Set(['media', 'business', 'agency', 'creator']);
const VALID_THEMES = new Set([
  'academic-ivory',
  'editorial-light',
  'broadcast-dark',
  'executive-emerald',
  'studio-sand',
  'newsroom-navy',
  'minimal-ink',
]);
const VALID_RADIUS = new Set(['sharp', 'soft', 'pill']);
const VALID_VARIANT = new Set(['filled', 'outline', 'subtle']);
const VALID_BLOCK_TYPES = new Set(['link', 'featured', 'business_info', 'heading']);

function clampStr(val: string | undefined | null, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeQuickContact(qc: QuickContact | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!qc) return out;
  if (qc.phone && qc.phone.trim()) out.phone = clampStr(qc.phone, 32);
  if (qc.whatsapp && qc.whatsapp.trim()) out.whatsapp = clampStr(qc.whatsapp, 32);
  if (qc.email && qc.email.trim()) out.email = clampStr(qc.email, 254);
  if (qc.mapUrl && qc.mapUrl.trim()) out.mapUrl = clampStr(qc.mapUrl, 512);
  return out;
}

function sanitizeBlock(b: BioBlock): Record<string, unknown> {
  const item: Record<string, unknown> = {
    id: clampStr(b.id || `blk-${Date.now()}`, 64),
    type: VALID_BLOCK_TYPES.has(b.type) ? b.type : 'link',
    title: clampStr(b.title, 140),
    url: clampStr(b.url, 1024),
    platform: clampStr(b.platform || 'website', 32),
    active: Boolean(b.active),
  };
  if (b.subtitle) item.subtitle = clampStr(b.subtitle, 200);
  if (b.thumbnailUrl && b.thumbnailUrl.length <= 100000) {
    item.thumbnailUrl = b.thumbnailUrl;
  }
  if (b.kicker) item.kicker = clampStr(b.kicker, 80);
  if (typeof b.highlight === 'boolean') item.highlight = b.highlight;
  if (b.metaLeft) item.metaLeft = clampStr(b.metaLeft, 80);
  if (b.metaRight) item.metaRight = clampStr(b.metaRight, 80);
  return item;
}

function mapDocToBioProfile(data: Record<string, unknown>, docId: string): BioProfile {
  const updatedRaw = data.updatedAt;
  const updatedAt =
    updatedRaw instanceof Timestamp
      ? updatedRaw.toDate().toISOString()
      : typeof updatedRaw === 'string'
        ? updatedRaw
        : new Date().toISOString();

  return {
    id: docId,
    handle: String(data.handle || docId),
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    isCloud: true,
    isPublished: typeof data.isPublished === 'boolean' ? data.isPublished : true,
    displayName: String(data.displayName || ''),
    roleTitle: String(data.roleTitle || ''),
    category: (VALID_CATEGORIES.has(String(data.category))
      ? data.category
      : 'business') as BioProfile['category'],
    location: String(data.location || ''),
    bio: String(data.bio || ''),
    verified: Boolean(data.verified),
    avatarUrl: String(data.avatarUrl || ''),
    coverUrl: String(data.coverUrl || ''),
    showCover: Boolean(data.showCover),
    showVCard: Boolean(data.showVCard),
    quickContact: (data.quickContact as QuickContact) || {},
    themeId: (VALID_THEMES.has(String(data.themeId))
      ? data.themeId
      : 'editorial-light') as BioProfile['themeId'],
    buttonRadius: (VALID_RADIUS.has(String(data.buttonRadius))
      ? data.buttonRadius
      : 'soft') as BioProfile['buttonRadius'],
    buttonVariant: (VALID_VARIANT.has(String(data.buttonVariant))
      ? data.buttonVariant
      : 'filled') as BioProfile['buttonVariant'],
    blocks: Array.isArray(data.blocks) ? (data.blocks as BioBlock[]) : [],
    updatedAt,
  };
}

export async function syncUserAccount(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const email = clampStr(user.email || 'user@example.com', 254);
    const displayName = clampStr(user.displayName || 'Central Link User', 100);
    const authPhotoURL = clampStr(user.photoURL || '', 100000);

    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (authPhotoURL) payload.photoURL = authPhotoURL;
      await setDoc(ref, payload);
    } else {
      const existingData = snap.data() as Record<string, unknown>;
      const hasExistingPhoto =
        typeof existingData.photoURL === 'string' && existingData.photoURL.length > 0;
      const patch: Record<string, unknown> = {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (!hasExistingPhoto && authPhotoURL) {
        patch.photoURL = authPhotoURL;
      }
      await updateDoc(ref, patch);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAccountPhoto(
  user: User,
  photoDataUrl: string
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safePhoto = photoDataUrl.length <= 100000 ? photoDataUrl : '';
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const email = clampStr(user.email || 'user@example.com', 254);
      const displayName = clampStr(user.displayName || 'Central Link User', 100);
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        photoURL: safePhoto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        photoURL: safePhoto,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserAccountProfile(
  uid: string,
  onData: (profile: { photoURL?: string; displayName?: string } | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data() as Record<string, unknown>;
      onData({
        photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
        displayName:
          typeof d.displayName === 'string' ? d.displayName : undefined,
      });
    },
    (error) => {
      console.error('subscribeUserAccountProfile failed:', error);
    }
  );
}

export async function checkHandleAvailability(
  handle: string
): Promise<{ valid: boolean; available: boolean; ownerId?: string }> {
  if (!HANDLE_REGEX.test(handle)) {
    return { valid: false, available: false };
  }
  const path = `pages/${handle}`;
  try {
    const snap = await getDoc(doc(db, 'pages', handle));
    if (!snap.exists()) {
      return { valid: true, available: true };
    }
    const data = snap.data();
    return {
      valid: true,
      available: false,
      ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicPageByHandle(
  handle: string
): Promise<BioProfile | null> {
  if (!HANDLE_REGEX.test(handle)) return null;
  const path = `pages/${handle}`;
  try {
    const snap = await getDoc(doc(db, 'pages', handle));
    if (!snap.exists()) return null;
    return mapDocToBioProfile(snap.data(), snap.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicDirectory(
  maxItems = 24
): Promise<BioProfile[]> {
  const path = 'pages';
  try {
    const q = query(
      collection(db, 'pages'),
      where('isPublished', '==', true),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBioProfile(d.data(), d.id))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeUserPages(
  uid: string,
  onData: (pages: BioProfile[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'pages';
  const q = query(collection(db, 'pages'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapDocToBioProfile(d.data(), d.id))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCloudBioPage(
  user: User,
  profile: BioProfile
): Promise<BioProfile> {
  const cleanHandle = profile.handle.toLowerCase().trim();
  if (!HANDLE_REGEX.test(cleanHandle)) {
    throw new Error('ناونیشانی لینک دەبێت ٣ تا ٣٢ پیت بێت (تەنها پیتی ئینگلیزی بچووک، ژمارە، - یان _).');
  }
  const path = `pages/${cleanHandle}`;
  const ref = doc(db, 'pages', cleanHandle);

  const payload = {
    handle: cleanHandle,
    ownerId: user.uid,
    displayName: clampStr(profile.displayName || 'پەڕەی نوێ', 80),
    roleTitle: clampStr(profile.roleTitle, 120),
    category: VALID_CATEGORIES.has(profile.category) ? profile.category : 'business',
    location: clampStr(profile.location, 80),
    bio: clampStr(profile.bio, 260),
    verified: false,
    isPublished: profile.isPublished !== false,
    avatarUrl: profile.avatarUrl.length <= 100000 ? profile.avatarUrl : '',
    coverUrl: profile.coverUrl.length <= 150000 ? profile.coverUrl : '',
    showCover: Boolean(profile.showCover),
    showVCard: Boolean(profile.showVCard),
    quickContact: sanitizeQuickContact(profile.quickContact),
    themeId: VALID_THEMES.has(profile.themeId) ? profile.themeId : 'editorial-light',
    buttonRadius: VALID_RADIUS.has(profile.buttonRadius) ? profile.buttonRadius : 'soft',
    buttonVariant: VALID_VARIANT.has(profile.buttonVariant) ? profile.buttonVariant : 'filled',
    blocks: profile.blocks.slice(0, 30).map(sanitizeBlock),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return {
      ...profile,
      id: cleanHandle,
      handle: cleanHandle,
      ownerId: user.uid,
      isCloud: true,
      isPublished: payload.isPublished,
      verified: false,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudBioPage(profile: BioProfile): Promise<void> {
  const cleanHandle = profile.handle.toLowerCase().trim();
  const path = `pages/${cleanHandle}`;
  const ref = doc(db, 'pages', cleanHandle);

  const patch = {
    displayName: clampStr(profile.displayName || 'پەڕەی نوێ', 80),
    roleTitle: clampStr(profile.roleTitle, 120),
    category: VALID_CATEGORIES.has(profile.category) ? profile.category : 'business',
    location: clampStr(profile.location, 80),
    bio: clampStr(profile.bio, 260),
    isPublished: profile.isPublished !== false,
    avatarUrl: profile.avatarUrl.length <= 100000 ? profile.avatarUrl : '',
    coverUrl: profile.coverUrl.length <= 150000 ? profile.coverUrl : '',
    showCover: Boolean(profile.showCover),
    showVCard: Boolean(profile.showVCard),
    quickContact: sanitizeQuickContact(profile.quickContact),
    themeId: VALID_THEMES.has(profile.themeId) ? profile.themeId : 'editorial-light',
    buttonRadius: VALID_RADIUS.has(profile.buttonRadius) ? profile.buttonRadius : 'soft',
    buttonVariant: VALID_VARIANT.has(profile.buttonVariant) ? profile.buttonVariant : 'filled',
    blocks: profile.blocks.slice(0, 30).map(sanitizeBlock),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(ref, patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudBioPage(handle: string): Promise<void> {
  const path = `pages/${handle}`;
  try {
    await deleteDoc(doc(db, 'pages', handle));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Compresses an uploaded image file on an offscreen canvas so it safely fits
 * inside Firestore's strict per-field string limits without degrading quality.
 */
export function compressImageFile(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.78,
  maxDataUrlLength = 145000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const renderAt = (w: number, h: number, q: number): string => {
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(w));
          canvas.height = Math.max(1, Math.round(h));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', q);
        };

        try {
          const baseRatio = Math.min(
            1,
            maxWidth / img.width,
            maxHeight / img.height
          );
          let w = Math.max(1, Math.round(img.width * baseRatio));
          let h = Math.max(1, Math.round(img.height * baseRatio));
          let q = quality;
          let result = renderAt(w, h, q);

          let attempts = 0;
          while (result.length > maxDataUrlLength && attempts < 6) {
            attempts += 1;
            if (q > 0.42) {
              q = Math.max(0.38, q - 0.14);
            } else {
              w = Math.max(160, Math.round(w * 0.78));
              h = Math.max(160, Math.round(h * 0.78));
            }
            result = renderAt(w, h, q);
          }

          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
