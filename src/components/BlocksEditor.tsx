import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Heading,
  Image as ImageIcon,
  Link2,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Radio,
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
  if (platform === 'email' && !trimmed.startsWith('mailto:') && trimmed.includes('@')) {
    return `mailto:${trimmed}`;
  }
  if (platform === 'whatsapp' && !trimmed.startsWith('http')) {
    const digits = trimmed.replace(/[^0-9]/g, '');
    if (digits) return `https://wa.me/${digits}`;
  }
  return trimmed;
}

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
  const [quickUrl, setQuickUrl] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setQuickPlatform(studioMode === 'media' ? 'youtube' : 'whatsapp');
    setQuickTitle('');
    setQuickUrl('');
    setExpandedId(null);
  }, [studioMode]);

  const linkBlocks = profile.blocks.filter((b) => !isMenuItemBlock(b));
  const menuBlocks = profile.blocks.filter((b) => isMenuItemBlock(b));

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
    setQuickUrl('');
  };

  const addSpecialBlock = (type: BlockType) => {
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

  /* =====================================================================
     DESIGN 1: MEDIA CREATORS — ESPRESSO NOIR BROADCAST STUDIO CONSOLE
     ===================================================================== */
  if (isMedia) {
    const darkInput =
      'w-full px-3.5 py-2.5 text-sm bg-[#140E0B] border border-[#443126] rounded-lg text-[#F6EFE6] placeholder:text-[#8E7766] focus:outline-none focus:border-[#D4A373] focus:ring-2 focus:ring-[#D4A373]/20 transition-colors';

    return (
      <div className="space-y-6 text-[#F6EFE6]">
        {/* Noir Broadcast Header */}
        <div className="pb-5 border-b border-[#3A2920] flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#2C1F18] border border-[#5B4131] text-[#D4A373] flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl sm:text-[26px] font-bold text-[#FAF3EA] tracking-tight">
                {t.quickBuilder.mediaTitle}
              </h2>
              <p className="text-xs text-[#C2AC97] mt-1 leading-relaxed max-w-xl">
                {t.quickBuilder.mediaSubtitle}
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={loadStarterPack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#E8BC8C] bg-[#2B1E17] hover:bg-[#3A291F] border border-[#5C4232] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
            <span>{t.quickBuilder.loadStarterPack}</span>
          </motion.button>
        </div>

        {/* Dark Broadcast Quick-Add Console with 4-Column Visual Channel Tiles */}
        <form
          onSubmit={handleQuickAddSubmit}
          className="p-4 sm:p-5 rounded-2xl bg-[#241A14] border border-[#3E2C22] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#E6BC8E]">
              {t.quickBuilder.oneClickPlatforms}
            </span>
            <span className="text-[11px] font-mono-num text-[#B59E8A]">
              {t.platforms[quickPlatform]}
            </span>
          </div>

          {/* 2x4 Visual Broadcast Channel Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {platformChips.map((pid) => {
              const selected = quickPlatform === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    setQuickPlatform(pid);
                    if (!quickTitle.trim()) {
                      setQuickTitle(t.platforms[pid]);
                    }
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-xl border transition-all cursor-pointer text-start ${
                    selected
                      ? 'bg-[#D4A373] text-[#1A120D] border-[#E8C299] font-bold shadow-sm'
                      : 'bg-[#19120E] text-[#DFCEBD] border-[#392920] hover:bg-[#2F221A] hover:border-[#594030] font-medium'
                  }`}
                >
                  <PlatformIcon
                    platform={pid}
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-[#1A120D]' : 'text-[#D4A373]'
                    }`}
                  />
                  <span className="truncate">{t.platforms[pid]}</span>
                </button>
              );
            })}
          </div>

          {/* Dark Console Fast Input Row */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.25fr_auto] gap-2.5 pt-1">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={t.quickBuilder.titlePlaceholder}
              className={darkInput}
            />
            <input
              type="text"
              dir="ltr"
              value={quickUrl}
              onChange={(e) => {
                const val = e.target.value;
                setQuickUrl(val);
                const detected = detectPlatformFromUrl(val);
                if (detected) setQuickPlatform(detected);
              }}
              placeholder={t.quickBuilder.urlPlaceholder}
              className={`${darkInput} font-latin text-left`}
            />
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-[#1A120D] bg-[#D4A373] hover:bg-[#E1B487] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t.quickBuilder.addNow}</span>
            </motion.button>
          </div>

          {/* Extra Media Cards Bar */}
          <div className="pt-3 border-t border-[#3A2920] flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#A68E7A]">
              {t.quickBuilder.extraBlocksLabel}:
            </span>
            <button
              type="button"
              onClick={() => addSpecialBlock('featured')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F1E4D5] bg-[#19120E] border border-[#443126] rounded-lg hover:border-[#D4A373]/70 hover:bg-[#2C2019] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#D4A373]" />
              <span>{t.blocks.addFeatured}</span>
            </button>
            <button
              type="button"
              onClick={() => addSpecialBlock('heading')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F1E4D5] bg-[#19120E] border border-[#443126] rounded-lg hover:border-[#D4A373]/70 hover:bg-[#2C2019] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Heading className="w-3.5 h-3.5 text-[#B59E8A]" />
              <span>{t.blocks.addHeading}</span>
            </button>
          </div>
        </form>

        {/* Creator Channel Cards Deck */}
        {linkBlocks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-11 px-6 text-center border border-dashed border-[#4D372A] rounded-2xl bg-[#221813]"
          >
            <Radio className="w-7 h-7 text-[#D4A373] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#FAF3EA]">
              {t.blocks.emptyTitle}
            </p>
            <p className="text-xs text-[#B59E8A] mt-1 mb-5">
              {t.blocks.emptySubtitle}
            </p>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={loadStarterPack}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-[#1A120D] bg-[#D4A373] rounded-lg hover:bg-[#E1B487] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.quickBuilder.loadStarterPack}</span>
            </motion.button>
          </motion.div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {linkBlocks.map((block, index) => {
                const isExpanded = expandedId === block.id;
                return (
                  <motion.div
                    key={block.id}
                    layout="position"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className={`rounded-xl border overflow-hidden transition-colors ${
                      !block.active
                        ? 'bg-[#1D1511] border-[#33241C] opacity-65'
                        : block.highlight
                          ? 'bg-[#281D16] border-[#8D6542]'
                          : 'bg-[#241A14] border-[#3C2B21]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#2C2019] transition-colors">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : block.id)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                            block.highlight
                              ? 'bg-[#D4A373] text-[#1A120D] border-[#E6BE94]'
                              : 'bg-[#17100C] text-[#D4A373] border-[#423025]'
                          }`}
                        >
                          {block.type === 'heading' ? (
                            <Heading className="w-4 h-4" />
                          ) : block.type === 'business_info' ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <PlatformIcon platform={block.platform} className="w-4 h-4" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#FAF3EA] truncate">
                              {block.title || t.blocks.untitled}
                            </span>
                            {block.highlight && (
                              <Star className="w-3.5 h-3.5 text-[#D4A373] fill-[#D4A373] shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#AE9682] truncate mt-0.5">
                            <span>{t.blockTypes[block.type]}</span>
                            {block.type !== 'heading' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{t.platforms[block.platform]}</span>
                              </>
                            )}
                            {!block.active && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#E6A969] font-medium">
                                  {t.blocks.hiddenLabel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          aria-label="Move up"
                          className="p-1.5 text-[#AE9682] hover:text-[#FAF3EA] disabled:opacity-30 rounded-md hover:bg-[#3A2920] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === linkBlocks.length - 1}
                          aria-label="Move down"
                          className="p-1.5 text-[#AE9682] hover:text-[#FAF3EA] disabled:opacity-30 rounded-md hover:bg-[#3A2920] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, { active: !block.active })
                          }
                          aria-label="Toggle visibility"
                          className="p-1.5 text-[#AE9682] hover:text-[#FAF3EA] rounded-md hover:bg-[#3A2920] cursor-pointer"
                        >
                          {block.active ? (
                            <Eye className="w-3.5 h-3.5 text-[#D4A373]" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : block.id)
                          }
                          aria-label="Expand editor"
                          className="p-1.5 text-[#AE9682] hover:text-[#FAF3EA] rounded-md hover:bg-[#3A2920] cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="px-4 pb-4 pt-3.5 border-t border-[#3A2920] bg-[#1A120E] space-y-3.5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div
                              className={
                                block.type === 'heading' ? 'sm:col-span-2' : ''
                              }
                            >
                              <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
                                {block.type === 'heading'
                                  ? t.blocks.sectionTitleField
                                  : t.blocks.mainTitleField}
                              </label>
                              <input
                                type="text"
                                value={block.title}
                                onChange={(e) =>
                                  updateBlock(block.id, { title: e.target.value })
                                }
                                className={darkInput}
                              />
                            </div>

                            {block.type !== 'heading' && (
                              <div>
                                <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
                                  {t.blocks.platformField}
                                </label>
                                <select
                                  value={block.platform}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      platform: e.target.value as PlatformId,
                                    })
                                  }
                                  className={darkInput}
                                >
                                  {ALL_PLATFORMS.map((p) => (
                                    <option
                                      key={p}
                                      value={p}
                                      className="bg-[#1B130F] text-[#F6EFE6]"
                                    >
                                      {t.platforms[p]}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          {block.type !== 'heading' && (
                            <>
                              <div>
                                <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
                                  {t.blocks.urlField}
                                </label>
                                <input
                                  type="url"
                                  dir="ltr"
                                  value={block.url}
                                  onChange={(e) =>
                                    handleUrlChange(block, e.target.value)
                                  }
                                  placeholder="https://youtube.com/@channel"
                                  className={`${darkInput} font-latin text-left`}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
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
                                  className={darkInput}
                                />
                              </div>
                            </>
                          )}

                          {block.type === 'featured' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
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
                                  className={darkInput}
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#D6C2AE] mb-1">
                                  {t.blocks.cardImageField}
                                </label>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#FAF3EA] bg-[#281D16] border border-[#4D382B] rounded-lg hover:bg-[#35261D] cursor-pointer whitespace-nowrap">
                                    <ImageIcon className="w-3.5 h-3.5 text-[#D4A373]" />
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
                                    className="px-2.5 py-2 text-xs text-[#C2AC97] hover:text-[#FAF3EA] cursor-pointer"
                                  >
                                    {t.blocks.presetImage}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="pt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#34241C]">
                            {block.type === 'link' ? (
                              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#DFCEBD] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(block.highlight)}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      highlight: e.target.checked,
                                    })
                                  }
                                  className="rounded border-[#5A4232] accent-[#D4A373]"
                                />
                                <span>{t.blocks.highlightToggle}</span>
                              </label>
                            ) : (
                              <span />
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => duplicateBlock(block, index)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#C8B29D] hover:text-[#FAF3EA] rounded-md hover:bg-[#2F221A] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{t.blocks.duplicate}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteBlock(block.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#F29C9C] hover:text-[#FFD1D1] rounded-md hover:bg-red-950/60 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t.blocks.delete}</span>
                              </button>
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
  }

  /* =====================================================================
     DESIGN 2: BUSINESS OWNERS — EXECUTIVE ARCHITECTURAL IVORY & BRONZE DESK
     ===================================================================== */
  const executiveInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C7BA] rounded-lg text-[#1F1A17] placeholder:text-[#9A8B7D] focus:outline-none focus:border-[#4A2E20] focus:ring-2 focus:ring-[#4A2E20]/12 transition-colors';

  return (
    <div className="space-y-6 text-[#1F1A17]">
      {/* Executive Architectural Header */}
      <div className="pb-5 border-b-2 border-[#EDE5DC] flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-[#2E1E15] text-[#F4E6D6] flex items-center justify-center shrink-0 shadow-xs">
            <Briefcase className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-editorial text-2xl sm:text-[26px] font-bold text-[#1F1A17] tracking-tight">
              {t.quickBuilder.businessTitle}
            </h2>
            <p className="text-xs text-[#645549] mt-1 leading-relaxed max-w-xl">
              {t.quickBuilder.businessSubtitle}
            </p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={loadStarterPack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2E1E15] bg-[#F7F3EE] hover:bg-[#ECE3D8] border border-[#D6C8B8] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#7C4D32]" />
          <span>{t.quickBuilder.loadStarterPack}</span>
        </motion.button>
      </div>

      {/* Prominent Top Direct Business Contact Desk (WhatsApp · Call · Maps) */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#F8F5F1] border border-[#DDD1C4] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#5C3A28]">
            {t.quickBuilder.quickContactTitle}
          </span>
          <span className="text-[11px] font-mono-num text-[#7E6B5C]">
            vCard · Direct
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-2.5 rounded-lg border border-[#E3D8CC]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C3A28] mb-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#7C4D32]" />
              <span>WhatsApp</span>
            </div>
            <input
              type="tel"
              dir="ltr"
              value={profile.quickContact.whatsapp || ''}
              onChange={(e) => updateQuickContact('whatsapp', e.target.value)}
              placeholder={t.quickBuilder.whatsappPlaceholder}
              className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4D9CD] rounded-md text-[#1F1A17] placeholder:text-[#A49384] font-latin text-left focus:outline-none focus:border-[#4A2E20]"
            />
          </div>

          <div className="bg-white p-2.5 rounded-lg border border-[#E3D8CC]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C3A28] mb-1.5">
              <Phone className="w-3.5 h-3.5 text-[#7C4D32]" />
              <span>{t.platforms.phone}</span>
            </div>
            <input
              type="tel"
              dir="ltr"
              value={profile.quickContact.phone || ''}
              onChange={(e) => updateQuickContact('phone', e.target.value)}
              placeholder={t.quickBuilder.phonePlaceholder}
              className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4D9CD] rounded-md text-[#1F1A17] placeholder:text-[#A49384] font-latin text-left focus:outline-none focus:border-[#4A2E20]"
            />
          </div>

          <div className="bg-white p-2.5 rounded-lg border border-[#E3D8CC]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C3A28] mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#7C4D32]" />
              <span>{t.platforms.maps}</span>
            </div>
            <input
              type="url"
              dir="ltr"
              value={profile.quickContact.mapUrl || ''}
              onChange={(e) => updateQuickContact('mapUrl', e.target.value)}
              placeholder={t.quickBuilder.mapPlaceholder}
              className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4D9CD] rounded-md text-[#1F1A17] placeholder:text-[#A49384] font-latin text-left focus:outline-none focus:border-[#4A2E20]"
            />
          </div>
        </div>
      </div>

      {/* Structured Client Link Composer */}
      <form
        onSubmit={handleQuickAddSubmit}
        className="p-4 sm:p-5 rounded-xl bg-white border border-[#D8CBBF] shadow-[0_2px_10px_rgba(46,30,21,0.04)] space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#2E1E15]">
            {t.quickBuilder.oneClickPlatforms}
          </span>
          <span className="text-[11px] font-medium text-[#7C4D32]">
            {t.platforms[quickPlatform]}
          </span>
        </div>

        {/* Crisp Architectural Platform Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {platformChips.map((pid) => {
            const selected = quickPlatform === pid;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => {
                  setQuickPlatform(pid);
                  if (!quickTitle.trim()) {
                    setQuickTitle(t.platforms[pid]);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#2E1E15] text-[#FFFDF9] border-[#2E1E15]'
                    : 'bg-[#FAF8F5] text-[#43342B] border-[#DDD1C4] hover:bg-[#EFE7DD]'
                }`}
              >
                <PlatformIcon platform={pid} className="w-3.5 h-3.5" />
                <span>{t.platforms[pid]}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr_auto] gap-2.5 pt-1">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder={t.quickBuilder.titlePlaceholder}
            className={executiveInput}
          />
          <input
            type="text"
            dir="ltr"
            value={quickUrl}
            onChange={(e) => {
              const val = e.target.value;
              setQuickUrl(val);
              const detected = detectPlatformFromUrl(val);
              if (detected) setQuickPlatform(detected);
            }}
            placeholder={t.quickBuilder.urlPlaceholder}
            className={`${executiveInput} font-latin text-left`}
          />
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#2E1E15] hover:bg-[#4A2E20] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.quickBuilder.addNow}</span>
          </motion.button>
        </div>

        {/* Business Special Blocks Bar */}
        <div className="pt-2.5 border-t border-[#EDE5DC] flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#7E6B5C]">
            {t.quickBuilder.extraBlocksLabel}:
          </span>
          <button
            type="button"
            onClick={() => addSpecialBlock('business_info')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#2E1E15] bg-[#F8F5F1] border border-[#DDD1C4] rounded-md hover:bg-[#EFE7DD] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5 text-[#7C4D32]" />
            <span>{t.blocks.addHours}</span>
          </button>
          <button
            type="button"
            onClick={() => addSpecialBlock('featured')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#2E1E15] bg-[#F8F5F1] border border-[#DDD1C4] rounded-md hover:bg-[#EFE7DD] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
            <span>{t.blocks.addFeatured}</span>
          </button>
          <button
            type="button"
            onClick={() => addSpecialBlock('heading')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#2E1E15] bg-[#F8F5F1] border border-[#DDD1C4] rounded-md hover:bg-[#EFE7DD] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heading className="w-3.5 h-3.5 text-[#7E6B5C]" />
            <span>{t.blocks.addHeading}</span>
          </button>
        </div>
      </form>

      {/* Executive Client Action Ledger */}
      {linkBlocks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-10 px-6 text-center border border-dashed border-[#D1C3B4] rounded-xl bg-[#FAF8F5]"
        >
          <Link2 className="w-7 h-7 text-[#7C4D32] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#1F1A17]">
            {t.blocks.emptyTitle}
          </p>
          <p className="text-xs text-[#645549] mt-1 mb-4">
            {t.blocks.emptySubtitle}
          </p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={loadStarterPack}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#2E1E15] rounded-lg hover:bg-[#4A2E20] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.quickBuilder.loadStarterPack}</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="divide-y divide-[#ECE4DC] border border-[#D8CBBF] rounded-xl bg-white overflow-hidden">
          <AnimatePresence initial={false}>
            {linkBlocks.map((block, index) => {
              const isExpanded = expandedId === block.id;
              return (
                <motion.div
                  key={block.id}
                  layout="position"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className={`transition-colors ${
                    !block.active ? 'bg-[#F8F5F1] opacity-70' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAF7F3] transition-colors">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : block.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono-num font-bold text-[#9C8674] w-5 text-center shrink-0"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span className="w-9 h-9 rounded-lg bg-[#F5EFE8] border border-[#E5DACD] text-[#4A2E20] flex items-center justify-center shrink-0">
                        {block.type === 'heading' ? (
                          <Heading className="w-4 h-4" />
                        ) : block.type === 'business_info' ? (
                          <Clock className="w-4 h-4" />
                        ) : (
                          <PlatformIcon platform={block.platform} className="w-4 h-4" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#1F1A17] truncate">
                          {block.title || t.blocks.untitled}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#7E6B5C] truncate mt-0.5">
                          <span>{t.blockTypes[block.type]}</span>
                          {block.type !== 'heading' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{t.platforms[block.platform]}</span>
                            </>
                          )}
                          {!block.active && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#9A5B13] font-medium">
                                {t.blocks.hiddenLabel}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label="Move up"
                        className="p-1.5 text-[#7E6B5C] hover:text-[#1F1A17] disabled:opacity-30 rounded-md hover:bg-[#EFE7DD] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === linkBlocks.length - 1}
                        aria-label="Move down"
                        className="p-1.5 text-[#7E6B5C] hover:text-[#1F1A17] disabled:opacity-30 rounded-md hover:bg-[#EFE7DD] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(block.id, { active: !block.active })
                        }
                        aria-label="Toggle visibility"
                        className="p-1.5 text-[#7E6B5C] hover:text-[#1F1A17] rounded-md hover:bg-[#EFE7DD] cursor-pointer"
                      >
                        {block.active ? (
                          <Eye className="w-3.5 h-3.5 text-[#4A2E20]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : block.id)}
                        aria-label="Expand editor"
                        className="p-1.5 text-[#7E6B5C] hover:text-[#1F1A17] rounded-md hover:bg-[#EFE7DD] cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="px-4 pb-4 pt-3.5 border-t border-[#ECE4DC] bg-[#F8F5F1] space-y-3.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div
                            className={
                              block.type === 'heading' ? 'sm:col-span-2' : ''
                            }
                          >
                            <label className="block text-xs font-semibold text-[#43342B] mb-1">
                              {block.type === 'heading'
                                ? t.blocks.sectionTitleField
                                : t.blocks.mainTitleField}
                            </label>
                            <input
                              type="text"
                              value={block.title}
                              onChange={(e) =>
                                updateBlock(block.id, { title: e.target.value })
                              }
                              className={executiveInput}
                            />
                          </div>

                          {block.type !== 'heading' && (
                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
                                {t.blocks.platformField}
                              </label>
                              <select
                                value={block.platform}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    platform: e.target.value as PlatformId,
                                  })
                                }
                                className={executiveInput}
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
                          <>
                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
                                {t.blocks.urlField}
                              </label>
                              <input
                                type="url"
                                dir="ltr"
                                value={block.url}
                                onChange={(e) =>
                                  handleUrlChange(block, e.target.value)
                                }
                                placeholder="https://wa.me/9647500000000"
                                className={`${executiveInput} font-latin text-left`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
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
                                className={executiveInput}
                              />
                            </div>
                          </>
                        )}

                        {block.type === 'featured' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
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
                                className={executiveInput}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
                                {t.blocks.cardImageField}
                              </label>
                              <div className="flex items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1F1A17] bg-white border border-[#D4C7BA] rounded-lg hover:bg-[#F5EFE8] cursor-pointer whitespace-nowrap">
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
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
                                  className="px-2.5 py-2 text-xs text-[#645549] hover:text-[#1F1A17] cursor-pointer"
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
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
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
                                className={executiveInput}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#43342B] mb-1">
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
                                className={executiveInput}
                              />
                            </div>
                          </div>
                        )}

                        <div className="pt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3D8CC]">
                          {block.type === 'link' ? (
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#43342B] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(block.highlight)}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    highlight: e.target.checked,
                                  })
                                }
                                className="rounded border-[#D4C7BA] accent-[#2E1E15]"
                              />
                              <span>{t.blocks.highlightToggle}</span>
                            </label>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => duplicateBlock(block, index)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#645549] hover:text-[#1F1A17] rounded-md hover:bg-[#ECE3D8] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.blocks.duplicate}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBlock(block.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:text-[#7F1D1D] rounded-md hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.blocks.delete}</span>
                            </button>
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
