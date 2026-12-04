export type ProfileCategory = 'media' | 'business' | 'agency' | 'creator';

export type PlatformId =
  | 'website'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'tiktok'
  | 'x'
  | 'telegram'
  | 'whatsapp'
  | 'snapchat'
  | 'linkedin'
  | 'podcast'
  | 'maps'
  | 'menu'
  | 'press'
  | 'phone'
  | 'email';

export type BlockType = 'link' | 'featured' | 'business_info' | 'heading';

export interface BioBlock {
  id: string;
  type: BlockType;
  title: string;
  subtitle?: string;
  url: string;
  platform: PlatformId;
  active: boolean;
  thumbnailUrl?: string;
  kicker?: string;
  highlight?: boolean;
  /** Used for business_info block (e.g. opening hours or address summary) */
  metaLeft?: string;
  metaRight?: string;
}

export type ThemeId =
  | 'academic-ivory'
  | 'editorial-light'
  | 'broadcast-dark'
  | 'executive-emerald'
  | 'studio-sand'
  | 'newsroom-navy'
  | 'minimal-ink';

export type ButtonRadius = 'sharp' | 'soft' | 'pill';
export type ButtonVariant = 'filled' | 'outline' | 'subtle';

export interface QuickContact {
  phone?: string;
  whatsapp?: string;
  email?: string;
  mapUrl?: string;
}

export interface BioProfile {
  id: string;
  handle: string;
  ownerId?: string;
  isCloud?: boolean;
  isPublished?: boolean;
  displayName: string;
  roleTitle: string;
  category: ProfileCategory;
  location: string;
  bio: string;
  verified: boolean;
  avatarUrl: string;
  coverUrl: string;
  showCover: boolean;
  showVCard: boolean;
  quickContact: QuickContact;
  themeId: ThemeId;
  buttonRadius: ButtonRadius;
  buttonVariant: ButtonVariant;
  blocks: BioBlock[];
  updatedAt: string;
}

export interface ClickEventRecord {
  blockId: string;
  blockTitle: string;
  platform: PlatformId;
  timestamp: string;
}

export interface ProfileAnalytics {
  views: number;
  clicksByBlock: Record<string, number>;
  recentEvents: ClickEventRecord[];
}

export type WorkspaceSection =
  | 'media'
  | 'business'
  | 'menu'
  | 'profile'
  | 'design'
  | 'pages'
  | 'pricing'
  | 'adminOrders'
  | 'templates'
  | 'share'
  | 'directory'
  | 'analytics'
  | 'account';
export type EditorTab = 'profile' | 'links' | 'design' | 'pages';
