import { BioProfile, PlatformId } from '../types/bio';

/**
 * Encodes a BioProfile into a URL-safe base64 string so shared links work
 * standalone across browsers. Strips oversized custom uploaded data URLs
 * (> 4KB) so the URL stays compact and scannable in QR codes.
 */
export function encodeProfileToShareParam(profile: BioProfile): string {
  const compact: BioProfile = {
    ...profile,
    avatarUrl: profile.avatarUrl.startsWith('data:') && profile.avatarUrl.length > 4000
      ? ''
      : profile.avatarUrl,
    coverUrl: profile.coverUrl.startsWith('data:') && profile.coverUrl.length > 4000
      ? ''
      : profile.coverUrl,
    blocks: profile.blocks.map((b) => ({
      ...b,
      thumbnailUrl:
        b.thumbnailUrl && b.thumbnailUrl.startsWith('data:') && b.thumbnailUrl.length > 4000
          ? ''
          : b.thumbnailUrl,
    })),
  };

  try {
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeProfileFromShareParam(param: string): BioProfile | null {
  try {
    const base64 = param.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 ? '='.repeat(4 - (base64.length % 4)) : '';
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as BioProfile;
    if (!parsed || typeof parsed.displayName !== 'string' || !Array.isArray(parsed.blocks)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildShareableUrl(profile: BioProfile): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kurdlink.bio';
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (profile.isCloud && profile.handle) {
    return `${origin}${pathname}?u=${encodeURIComponent(profile.handle)}`;
  }
  const encoded = encodeProfileToShareParam(profile);
  if (!encoded) {
    return `${origin}${pathname}?u=${encodeURIComponent(profile.handle)}`;
  }
  return `${origin}${pathname}?u=${encodeURIComponent(profile.handle)}#p=${encoded}`;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function detectPlatformFromUrl(url: string): PlatformId | null {
  const lower = url.toLowerCase();
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'instagram';
  if (lower.includes('facebook.com') || lower.includes('fb.com')) return 'facebook';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'x';
  if (lower.includes('t.me') || lower.includes('telegram.me')) return 'telegram';
  if (lower.includes('wa.me') || lower.includes('whatsapp.com')) return 'whatsapp';
  if (lower.includes('snapchat.com')) return 'snapchat';
  if (lower.includes('linkedin.com')) return 'linkedin';
  if (lower.includes('maps.google') || lower.includes('goo.gl/maps') || lower.includes('maps.app')) return 'maps';
  if (lower.includes('spotify.com') || lower.includes('podcasts.apple')) return 'podcast';
  if (lower.startsWith('mailto:')) return 'email';
  if (lower.startsWith('tel:')) return 'phone';
  return null;
}

export function sanitizeHandle(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\s.]+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

/**
 * Generates and triggers download of a standard .vcf vCard contact file
 * so visitors can save a business owner or journalist directly to their phone.
 */
export function downloadVCard(profile: BioProfile): void {
  const cleanName = profile.displayName.replace(/\n/g, ' ').trim();
  const cleanRole = profile.roleTitle.replace(/\n/g, ' ').trim();
  const cleanNote = profile.bio.replace(/\n/g, ' ').trim();
  const shareUrl = buildShareableUrl(profile);

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${cleanName}`,
    `TITLE:${cleanRole}`,
    profile.location ? `ADR;TYPE=WORK:;;${profile.location};;;;` : '',
    profile.quickContact.phone ? `TEL;TYPE=CELL:${profile.quickContact.phone}` : '',
    profile.quickContact.email ? `EMAIL;TYPE=INTERNET:${profile.quickContact.email}` : '',
    `URL:${shareUrl}`,
    `NOTE:${cleanNote}`,
    'END:VCARD',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `${profile.handle || 'contact'}.vcf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}
