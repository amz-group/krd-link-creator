import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Clock,
  Copy,
  Heading,
  Image as ImageIcon,
  Link2,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { BioBlock, BioProfile, BlockType, PlatformId } from '../types/bio';
import { ASSET_PATHS } from '../data/templates';
import { detectPlatformFromUrl } from '../utils/share';
import { compressImageFile } from '../services/bioService';
import { PlatformIcon } from './PlatformIcon';
import { AppLang, Translations } from '../i18n/translations';

export type LinkStudioMode = 'media' | 'business';

interface BlocksEditorProps {
  profile: BioProfile;
  studioMode: LinkStudioMode;
  lang: AppLang;
  t: Translations;
  onChange: (updated: BioProfile) => void;
}

const ALL_PLATFORMS: PlatformId[] = [
  'website',
  'instagram',
  'facebook',
  'youtube',
  'tiktok',
  'x',
  'telegram',
  'whatsapp',
  'snapchat',
  'linkedin',
  'podcast',
  'maps',
  'menu',
  'press',
  'phone',
  'email',
];

const MEDIA_PLATFORMS: PlatformId[] = [
  'youtube',
  'instagram',
  'tiktok',
  'snapchat',
  'x',
  'telegram',
  'podcast',
  'press',
];

const BUSINESS_PLATFORMS: PlatformId[] = [
  'whatsapp',
  'phone',
  'maps',
  'website',
  'instagram',
  'facebook',
  'email',
  'linkedin',
];

function isMenuItemBlock(block: BioBlock): boolean {
  return (
    block.type === 'link' &&
    block.platform === 'menu' &&
    Boolean(block.metaLeft || block.metaRight)
  );
}

function buildSmartUrl(platform: PlatformId, raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (platform === 'whatsapp') return 'https://wa.me/9647500000000';
    if (platform === 'phone') return 'tel:+9647500000000';
    if (platform === 'email') return 'mailto:hello@example.com';
    return 'https://';
  }
  if (platform === 'phone' && !trimmed.startsWith('tel:')) {
    return `tel:${trimmed.replace(/\s+/g, '')}`;
  }
  if (
    platform === 'email' &&
    !trimmed.startsWith('mailto:') &&
    trimmed.includes('@')
  ) {
    return `mailto:${trimmed}`;
  }
  if (platform === 'whatsapp' && !trimmed.startsWith('http')) {
    const digits = trimmed.replace(/[^0-9]/g, '');
    if (digits) return `https://wa.me/${digits}`;
  }
  return trimmed;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0B132B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] transition-colors';

export const BlocksEditor: React.FC<BlocksEditorProps> = ({
  profile,
  studioMode,
  lang,
  t,
  onChange,
}) => {
  const isMedia = studioMode === 'media';
  const platformChips = isMedia ? MEDIA_PLATFORMS : BUSINESS_PLATFORMS;

  const [quickPlatform, setQuickPlatform] = useState<PlatformId>(
    platformChips[0]
  );
  const [quickTitle, setQuickTitle] = useState('');
  const [isAutoTitle, setIsAutoTitle] = useState(true);
  const [quickUrl, setQuickUrl] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuickPlatform(studioMode === 'media' ? 'youtube' : 'whatsapp');
    setQuickTitle('');
    setIsAutoTitle(true);
    setQuickUrl('');
    setExpandedId(null);
    setMoreMenuOpen(false);
    setContactOpen(false);
  }, [studioMode]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onDocClick = (ev: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(ev.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [moreMenuOpen]);

  const linkBlocks = profile.blocks.filter((b) => !isMenuItemBlock(b));
  const menuBlocks = profile.blocks.filter((b) => isMenuItemBlock(b));

  const filledQuickContacts = [
    profile.quickContact.whatsapp,
    profile.quickContact.phone,
    profile.quickContact.mapUrl,
  ].filter((v) => Boolean(v?.trim())).length;

  const commitLinks = (
    nextLinks: BioBlock[],
    extraProfilePatch?: Partial<BioProfile>
  ) => {
    onChange({
      ...profile,
      ...(extraProfilePatch || {}),
      blocks: [...nextLinks, ...menuBlocks],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const detected = detectPlatformFromUrl(quickUrl);
    const chosenPlatform = detected || quickPlatform;
    const title = quickTitle.trim() || t.platforms[chosenPlatform];
    const url = buildSmartUrl(chosenPlatform, quickUrl);

    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newBlock: BioBlock = {
      id,
      type: 'link',
      title,
      subtitle: '',
      url,
      platform: chosenPlatform,
      active: true,
    };

    const nextCategory =
      isMedia && profile.category === 'business'
        ? 'media'
        : !isMedia && profile.category === 'media'
          ? 'business'
          : profile.category;

    commitLinks([newBlock, ...linkBlocks], { category: nextCategory });
    setQuickTitle('');
    setIsAutoTitle(true);
    setQuickUrl('');
  };

  const addSpecialBlock = (type: BlockType) => {
    setMoreMenuOpen(false);
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    let newBlock: BioBlock;

    if (type === 'featured') {
      newBlock = {
        id,
        type: 'featured',
        kicker: isMedia
          ? lang === 'ku'
            ? 'نوێترین بڵاوکراوە / بەرنامە'
            : lang === 'ar'
              ? 'أحدث حلقة / تقرير'
              : 'Latest Episode / Report'
          : lang === 'ku'
            ? 'ئۆفەری تایبەت'
            : lang === 'ar'
              ? 'عرض خاص'
              : 'Featured Offer',
        title: isMedia
          ? lang === 'ku'
            ? 'ناونیشانی ڤیدیۆ، ڕاپۆرت یان پۆدکاست'
            : lang === 'ar'
              ? 'عنوان الفيديو أو التقرير أو البودكاست'
              : 'Featured Video, Report, or Podcast'
          : lang === 'ku'
            ? 'خزمەتگوزاری سەرەکی یان کەتەلۆگ'
            : lang === 'ar'
              ? 'الخدمة الرئيسية أو الكتالوج'
              : 'Featured Service or Product Catalog',
        subtitle:
          lang === 'ku'
            ? 'کلیک بکە بۆ بینینی وردەکاری زیاتر'
            : lang === 'ar'
              ? 'اضغط لعرض التفاصيل الكاملة'
              : 'Tap to view full details',
        url: isMedia ? 'https://youtube.com' : 'https://',
        platform: isMedia ? 'youtube' : 'website',
        thumbnailUrl: ASSET_PATHS.thumbFeaturedReport,
        active: true,
        highlight: true,
      };
    } else if (type === 'business_info') {
      newBlock = {
        id,
        type: 'business_info',
        title: t.blocks.addHours,
        subtitle:
          lang === 'ku'
            ? 'شەقامی سەرەکی، نهۆمی دووەم'
            : lang === 'ar'
              ? 'الشارع الرئيسي، الطابق الثاني'
              : 'Main Street, Floor 2',
        metaLeft:
          lang === 'ku'
            ? 'شەممە – پێنجشەممە ٠٩:٠٠ – ٢١:٠٠'
            : lang === 'ar'
              ? 'السبت – الخميس ٠٩:٠٠ – ٢١:٠٠'
              : 'Sat – Thu · 09:00 – 21:00',
        metaRight: profile.location || 'Erbil',
        url: 'https://maps.google.com',
        platform: 'maps',
        active: true,
      };
    } else {
      newBlock = {
        id,
        type: 'heading',
        title: t.blocks.defaultNewHeading,
        url: '',
        platform: 'website',
        active: true,
      };
    }

    commitLinks([newBlock, ...linkBlocks]);
    setExpandedId(id);
  };

  const loadStarterPack = () => {
    setMoreMenuOpen(false);
    const now = Date.now();
    const starters: BioBlock[] = isMedia
      ? [
          {
            id: `blk-${now}-1`,
            type: 'link',
            title:
              lang === 'ku'
                ? 'کەناڵی یوتیوبی فەرمی'
                : lang === 'ar'
                  ? 'قناة يوتيوب الرسمية'
                  : 'Official YouTube Channel',
            subtitle:
              lang === 'ku'
                ? 'بەرنامە و ڕاپۆرتە نوێیەکان'
                : lang === 'ar'
                  ? 'أحدث الحلقات والتقارير'
                  : 'Latest episodes & reports',
            url: 'https://youtube.com',
            platform: 'youtube',
            active: true,
            highlight: true,
          },
          {
            id: `blk-${now}-2`,
            type: 'link',
            title: 'Instagram',
            subtitle:
              lang === 'ku'
                ? 'ستۆری و چالاکی ڕۆژانە'
                : lang === 'ar'
                  ? 'اليوميات والتغطيات المباشرة'
                  : 'Daily stories & behind the scenes',
            url: 'https://instagram.com',
            platform: 'instagram',
            active: true,
          },
          {
            id: `blk-${now}-3`,
            type: 'link',
            title: 'TikTok',
            subtitle:
              lang === 'ku'
                ? 'ڤیدیۆ کورتەکان'
                : lang === 'ar'
                  ? 'مقاطع قصيرة'
                  : 'Short-form videos',
            url: 'https://tiktok.com',
            platform: 'tiktok',
            active: true,
          },
          {
            id: `blk-${now}-4`,
            type: 'link',
            title:
              lang === 'ku'
                ? 'کەناڵی تێلیگرام'
                : lang === 'ar'
                  ? 'قناة تيليجرام'
                  : 'Telegram Channel',
            subtitle:
              lang === 'ku'
                ? 'هەواڵ و بڵاوکراوەی خێرا'
                : lang === 'ar'
                  ? 'تحديثات فورية'
                  : 'Instant updates',
            url: 'https://t.me',
            platform: 'telegram',
            active: true,
          },
        ]
      : [
          {
            id: `blk-${now}-1`,
            type: 'link',
            title:
              lang === 'ku'
                ? 'داواکردن و حجزکردن لە واتسئاپ'
                : lang === 'ar'
                  ? 'الحجز والطلب عبر واتساب'
                  : 'Order & Book on WhatsApp',
            subtitle:
              lang === 'ku'
                ? 'وەڵامدانەوەی خێرا'
                : lang === 'ar'
                  ? 'رد مباشر وسريع'
                  : 'Fast direct response',
            url: 'https://wa.me/9647500000000',
            platform: 'whatsapp',
            active: true,
            highlight: true,
          },
          {
            id: `blk-${now}-2`,
            type: 'link',
            title:
              lang === 'ku'
                ? 'ناونیشان لەسەر Google Maps'
                : lang === 'ar'
                  ? 'الموقع على خرائط Google'
                  : 'Find Us on Google Maps',
            subtitle: profile.location || 'Erbil',
            url: 'https://maps.google.com',
            platform: 'maps',
            active: true,
          },
          {
            id: `blk-${now}-3`,
            type: 'link',
            title:
              lang === 'ku'
                ? 'پەڕەی ئینستاگرامی فەرمی'
                : lang === 'ar'
                  ? 'حساب إنستغرام الرسمي'
                  : 'Official Instagram',
            subtitle: '',
            url: 'https://instagram.com',
            platform: 'instagram',
            active: true,
          },
          {
            id: `blk-${now}-4`,
            type: 'business_info',
            title: t.blocks.addHours,
            subtitle:
              lang === 'ku'
                ? 'هەموو ڕۆژێک کراوەیە'
                : lang === 'ar'
                  ? 'مفتوح يومياً'
                  : 'Open daily',
            metaLeft: '09:00 – 22:00',
            metaRight: profile.location || 'Erbil',
            url: 'https://maps.google.com',
            platform: 'maps',
            active: true,
          },
        ];

    commitLinks([...starters, ...linkBlocks], {
      category: isMedia ? 'media' : 'business',
    });
  };

  const updateBlock = (id: string, patch: Partial<BioBlock>) => {
    commitLinks(
      linkBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleUrlChange = (block: BioBlock, nextUrl: string) => {
    const detected = detectPlatformFromUrl(nextUrl);
    updateBlock(block.id, {
      url: nextUrl,
      ...(detected ? { platform: detected } : {}),
    });
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= linkBlocks.length) return;
    const next = [...linkBlocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    commitLinks(next);
  };

  const duplicateBlock = (block: BioBlock, index: number) => {
    const copy: BioBlock = {
      ...block,
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: `${block.title} (${t.studio.copy})`,
    };
    const next = [...linkBlocks];
    next.splice(index + 1, 0, copy);
    commitLinks(next);
    setExpandedId(copy.id);
  };

  const deleteBlock = (id: string) => {
    commitLinks(linkBlocks.filter((b) => b.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleThumbnailUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    blockId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640, 360, 0.76);
      updateBlock(blockId, { thumbnailUrl: compressed });
    } catch {
      // Ignore invalid image
    }
    e.target.value = '';
  };

  const updateQuickContact = (
    key: 'phone' | 'whatsapp' | 'mapUrl',
    value: string
  ) => {
    onChange({
      ...profile,
      quickContact: {
        ...profile.quickContact,
        [key]: value,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6 text-[#0B132B]">
      {/* Classic Minimal Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-lg font-bold text-[#0B132B] tracking-tight truncate">
            {isMedia ? t.quickBuilder.mediaTitle : t.quickBuilder.businessTitle}
          </h2>
          <span className="text-xs font-mono-num text-[#64748B] shrink-0">
            {linkBlocks.length}
          </span>
        </div>

        {/* Single Quiet "More" Popover for Extra Blocks & Starter Pack */}
        <div className="relative" ref={moreMenuRef}>
          <button
            type="button"
            onClick={() => setMoreMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0B132B] bg-[#F1F5FB] hover:bg-[#E6ECF5] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <MoreHorizontal className="w-4 h-4" />
            <span>{t.quickBuilder.extraBlocksLabel}</span>
          </button>

          <AnimatePresence>
            {moreMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute end-0 mt-1.5 w-52 py-1.5 bg-white border border-[#DCE4F0] rounded-xl shadow-[0_10px_28px_rgba(10,17,40,0.1)] z-30"
              >
                <button
                  type="button"
                  onClick={() => addSpecialBlock('featured')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#0B132B] hover:bg-[#F1F5FB] text-start cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#B47B12]" />
                  <span>{t.blocks.addFeatured}</span>
                </button>
                {!isMedia && (
                  <button
                    type="button"
                    onClick={() => addSpecialBlock('business_info')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#0B132B] hover:bg-[#F1F5FB] text-start cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#B47B12]" />
                    <span>{t.blocks.addHours}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => addSpecialBlock('heading')}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#0B132B] hover:bg-[#F1F5FB] text-start cursor-pointer"
                >
                  <Heading className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>{t.blocks.addHeading}</span>
                </button>
                <div className="my-1 border-t border-[#E6ECF5]" />
                <button
                  type="button"
                  onClick={loadStarterPack}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#B47B12] hover:bg-[#F1F5FB] text-start cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.quickBuilder.loadStarterPack}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Fast Classic 1-Line Link Composer */}
      <form onSubmit={handleQuickAddSubmit} className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.3fr_auto] gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => {
              const val = e.target.value;
              setQuickTitle(val);
              setIsAutoTitle(val.trim().length === 0);
            }}
            placeholder={t.quickBuilder.titlePlaceholder}
            className={INPUT_CLASS}
          />
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[#B47B12]">
              <PlatformIcon platform={quickPlatform} className="w-4 h-4" />
            </span>
            <input
              type="text"
              dir="ltr"
              value={quickUrl}
              onChange={(e) => {
                const val = e.target.value;
                setQuickUrl(val);
                const detected = detectPlatformFromUrl(val);
                if (detected) {
                  setQuickPlatform(detected);
                  const trimmed = quickTitle.trim().toLowerCase();
                  const isPlatformName = ALL_PLATFORMS.some(
                    (p) => t.platforms[p].trim().toLowerCase() === trimmed
                  );
                  if (!trimmed || isAutoTitle || isPlatformName) {
                    setQuickTitle(t.platforms[detected]);
                    setIsAutoTitle(true);
                  }
                }
              }}
              placeholder={t.quickBuilder.urlPlaceholder}
              className="w-full ps-9 pe-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0B132B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB] transition-colors font-latin text-left"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.quickBuilder.addNow}</span>
          </button>
        </div>

        {/* Quiet Icon-Only Quick Platform Strip */}
        <div className="flex items-center gap-1 flex-wrap">
          {platformChips.map((pid) => {
            const selected = quickPlatform === pid;
            return (
              <button
                key={pid}
                type="button"
                title={t.platforms[pid]}
                aria-label={t.platforms[pid]}
                onClick={() => {
                  setQuickPlatform(pid);
                  const trimmed = quickTitle.trim().toLowerCase();
                  const isPlatformName = ALL_PLATFORMS.some(
                    (p) => t.platforms[p].trim().toLowerCase() === trimmed
                  );
                  if (!trimmed || isAutoTitle || isPlatformName) {
                    setQuickTitle(t.platforms[pid]);
                    setIsAutoTitle(true);
                  }
                }}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#2563EB] text-[#FACC15]'
                    : 'text-[#64748B] hover:text-[#0B132B] hover:bg-[#EFF4FC]'
                }`}
              >
                <PlatformIcon platform={pid} className="w-3.5 h-3.5" />
              </button>
            );
          })}
          <span className="text-[11px] text-[#64748B] ms-1.5">
            {t.platforms[quickPlatform]}
          </span>
        </div>
      </form>

      {/* Collapsible Classic Business Quick Contact Row */}
      {!isMedia && (
        <div className="border-y border-[#E6ECF5]">
          <button
            type="button"
            onClick={() => setContactOpen((v) => !v)}
            className="w-full py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-[#334155] hover:text-[#0B132B] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#B47B12]" />
              <span>{t.quickBuilder.quickContactTitle}</span>
              {filledQuickContacts > 0 && (
                <span className="font-mono-num text-[11px] text-[#64748B]">
                  ({filledQuickContacts}/3)
                </span>
              )}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#64748B] transition-transform ${
                contactOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {contactOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden"
              >
                <div className="pb-4 pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="flex items-center gap-1 text-[11px] font-medium text-[#475569] mb-1">
                      <MessageCircle className="w-3 h-3 text-[#B47B12]" />
                      <span>WhatsApp</span>
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={profile.quickContact.whatsapp || ''}
                      onChange={(e) =>
                        updateQuickContact('whatsapp', e.target.value)
                      }
                      placeholder={t.quickBuilder.whatsappPlaceholder}
                      className={`${INPUT_CLASS} text-xs py-1.5 font-latin text-left`}
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-[11px] font-medium text-[#475569] mb-1">
                      <Phone className="w-3 h-3 text-[#B47B12]" />
                      <span>{t.platforms.phone}</span>
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={profile.quickContact.phone || ''}
                      onChange={(e) =>
                        updateQuickContact('phone', e.target.value)
                      }
                      placeholder={t.quickBuilder.phonePlaceholder}
                      className={`${INPUT_CLASS} text-xs py-1.5 font-latin text-left`}
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-[11px] font-medium text-[#475569] mb-1">
                      <MapPin className="w-3 h-3 text-[#B47B12]" />
                      <span>{t.platforms.maps}</span>
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={profile.quickContact.mapUrl || ''}
                      onChange={(e) =>
                        updateQuickContact('mapUrl', e.target.value)
                      }
                      placeholder={t.quickBuilder.mapPlaceholder}
                      className={`${INPUT_CLASS} text-xs py-1.5 font-latin text-left`}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Classic Hairline Link Ledger */}
      {linkBlocks.length === 0 ? (
        <div className="py-12 px-6 text-center border border-dashed border-[#CBD5E1] rounded-xl bg-[#F8FAFC]">
          <Link2 className="w-5 h-5 text-[#B47B12] mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-[#0B132B]">
            {t.blocks.emptyTitle}
          </p>
          <p className="text-xs text-[#64748B] mt-1 mb-4 max-w-xs mx-auto">
            {t.blocks.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={loadStarterPack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            <span>{t.quickBuilder.loadStarterPack}</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E6ECF5] border-t border-[#E6ECF5]">
          <AnimatePresence initial={false}>
            {linkBlocks.map((block, index) => {
              const isExpanded = expandedId === block.id;
              return (
                <motion.div
                  key={block.id}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className={!block.active ? 'opacity-55' : ''}
                >
                  {/* Clean Minimal Summary Row */}
                  <div className="flex items-center justify-between gap-3 py-3 group">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : block.id)
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          block.highlight
                            ? 'bg-[#2563EB] text-[#EAB308]'
                            : 'bg-[#EFF4FC] text-[#334155] group-hover:bg-[#E2EAF5]'
                        }`}
                      >
                        {block.type === 'heading' ? (
                          <Heading className="w-4 h-4" />
                        ) : block.type === 'business_info' ? (
                          <Clock className="w-4 h-4" />
                        ) : (
                          <PlatformIcon
                            platform={block.platform}
                            className="w-4 h-4"
                          />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-[#0B132B] truncate">
                          {block.title || t.blocks.untitled}
                        </div>
                        {block.type !== 'heading' && block.url && (
                          <div
                            dir="ltr"
                            className="text-[11px] font-mono-num text-[#64748B] truncate text-left"
                          >
                            {block.url.replace(/^https?:\/\//, '')}
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Just 2 Calm Controls: Switch + Expand */}
                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={block.active}
                        aria-label="Toggle visibility"
                        onClick={() =>
                          updateBlock(block.id, { active: !block.active })
                        }
                        className={`w-8 h-4.5 rounded-full transition-colors relative cursor-pointer ${
                          block.active ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`block w-3.5 h-3.5 rounded-full bg-white transition-all absolute top-[2px] ${
                            block.active ? 'end-[2px]' : 'start-[2px]'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : block.id)
                        }
                        aria-label="Edit link"
                        className="p-1 text-[#64748B] hover:text-[#0B132B] rounded-md hover:bg-[#EFF4FC] transition-colors cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180 text-[#0B132B]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Clean Inline Edit Drawer */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.14 }}
                        className="overflow-hidden"
                      >
                        <div className="mb-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div
                              className={
                                block.type === 'heading' ? 'sm:col-span-2' : ''
                              }
                            >
                              <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                {block.type === 'heading'
                                  ? t.blocks.sectionTitleField
                                  : t.blocks.mainTitleField}
                              </label>
                              <input
                                type="text"
                                value={block.title}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    title: e.target.value,
                                  })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>

                            {block.type !== 'heading' && (
                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.platformField}
                                </label>
                                <select
                                  value={block.platform}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      platform: e.target.value as PlatformId,
                                    })
                                  }
                                  className={INPUT_CLASS}
                                >
                                  {ALL_PLATFORMS.map((p) => (
                                    <option key={p} value={p}>
                                      {t.platforms[p]}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          {block.type !== 'heading' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.urlField}
                                </label>
                                <input
                                  type="url"
                                  dir="ltr"
                                  value={block.url}
                                  onChange={(e) =>
                                    handleUrlChange(block, e.target.value)
                                  }
                                  placeholder="https://"
                                  className={`${INPUT_CLASS} font-latin text-left`}
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.subtitleField}
                                </label>
                                <input
                                  type="text"
                                  value={block.subtitle || ''}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      subtitle: e.target.value,
                                    })
                                  }
                                  placeholder={t.blocks.subtitlePlaceholder}
                                  className={INPUT_CLASS}
                                />
                              </div>
                            </div>
                          )}

                          {block.type === 'featured' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.kickerField}
                                </label>
                                <input
                                  type="text"
                                  value={block.kicker || ''}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      kicker: e.target.value,
                                    })
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.cardImageField}
                                </label>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0B132B] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#EFF4FC] cursor-pointer whitespace-nowrap">
                                    <ImageIcon className="w-3.5 h-3.5 text-[#B47B12]" />
                                    <span>{t.blocks.changeImage}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) =>
                                        void handleThumbnailUpload(e, block.id)
                                      }
                                      className="hidden"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBlock(block.id, {
                                        thumbnailUrl:
                                          ASSET_PATHS.thumbFeaturedReport,
                                      })
                                    }
                                    className="px-2 py-2 text-xs text-[#475569] hover:text-[#0B132B] cursor-pointer"
                                  >
                                    {t.blocks.presetImage}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {block.type === 'business_info' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.hoursField}
                                </label>
                                <input
                                  type="text"
                                  value={block.metaLeft || ''}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      metaLeft: e.target.value,
                                    })
                                  }
                                  placeholder="09:00 – 21:00"
                                  className={INPUT_CLASS}
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-[#475569] mb-1">
                                  {t.blocks.branchField}
                                </label>
                                <input
                                  type="text"
                                  value={block.metaRight || ''}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      metaRight: e.target.value,
                                    })
                                  }
                                  placeholder="Erbil"
                                  className={INPUT_CLASS}
                                />
                              </div>
                            </div>
                          )}

                          {/* Bottom Actions Row */}
                          <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveBlock(index, -1)}
                                disabled={index === 0}
                                aria-label="Move up"
                                className="p-1.5 text-[#475569] hover:text-[#0B132B] disabled:opacity-30 rounded-md hover:bg-[#E6ECF5] cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveBlock(index, 1)}
                                disabled={index === linkBlocks.length - 1}
                                aria-label="Move down"
                                className="p-1.5 text-[#475569] hover:text-[#0B132B] disabled:opacity-30 rounded-md hover:bg-[#E6ECF5] cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              {block.type === 'link' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      highlight: !block.highlight,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                                    block.highlight
                                      ? 'bg-[#2563EB] text-[#FACC15]'
                                      : 'text-[#475569] hover:bg-[#E6ECF5]'
                                  }`}
                                >
                                  <Star
                                    className={`w-3 h-3 ${
                                      block.highlight ? 'fill-[#EAB308]' : ''
                                    }`}
                                  />
                                  <span>{t.blocks.highlightToggle}</span>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => duplicateBlock(block, index)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#0B132B] rounded-md hover:bg-[#E6ECF5] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{t.blocks.duplicate}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteBlock(block.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#B42318] hover:bg-red-50 rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t.blocks.delete}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
