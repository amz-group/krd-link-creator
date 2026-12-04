import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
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
  Sparkles,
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
  const platformChips =
    studioMode === 'media' ? MEDIA_PLATFORMS : BUSINESS_PLATFORMS;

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
  }, [studioMode]);

  const linkBlocks = profile.blocks.filter((b) => !isMenuItemBlock(b));
  const menuBlocks = profile.blocks.filter((b) => isMenuItemBlock(b));

  const commitLinks = (nextLinks: BioBlock[], extraProfilePatch?: Partial<BioProfile>) => {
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
      studioMode === 'media' && profile.category === 'business'
        ? 'media'
        : studioMode === 'business' && profile.category === 'media'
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
        kicker:
          studioMode === 'media'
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
        title:
          studioMode === 'media'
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
        url: studioMode === 'media' ? 'https://youtube.com' : 'https://',
        platform: studioMode === 'media' ? 'youtube' : 'website',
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
    const starters: BioBlock[] =
      studioMode === 'media'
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
      category: studioMode === 'media' ? 'media' : 'business',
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

  const fieldInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14 transition-colors';

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="pb-5 border-b border-[#E5D8CA] flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#231914]">
            {studioMode === 'media'
              ? t.quickBuilder.mediaTitle
              : t.quickBuilder.businessTitle}
          </h2>
          <p className="text-xs text-[#6E5849] mt-1 leading-relaxed">
            {studioMode === 'media'
              ? t.quickBuilder.mediaSubtitle
              : t.quickBuilder.businessSubtitle}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={loadStarterPack}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#4A2E20] bg-[#F5ECE2] hover:bg-[#EBDDCE] border border-[#DFCBB6] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#8A5630]" />
          <span>{t.quickBuilder.loadStarterPack}</span>
        </motion.button>
      </div>

      {/* Super-Fast 1-Step Quick Add Panel */}
      <form
        onSubmit={handleQuickAddSubmit}
        className="p-4 sm:p-5 rounded-xl bg-[#FAF4EC] border border-[#E5D8CA] space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#4A2E20]">
            {t.quickBuilder.oneClickPlatforms}
          </span>
          <span className="text-[11px] text-[#8C7362]">
            {t.platforms[quickPlatform]}
          </span>
        </div>

        {/* 1-Click Platform Picker Chips */}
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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#4A2E20] text-[#FFFDF9] border-[#4A2E20]'
                    : 'bg-white text-[#4A382E] border-[#DFD1C3] hover:bg-[#F3E8DC]'
                }`}
              >
                <PlatformIcon platform={pid} className="w-3.5 h-3.5" />
                <span>{t.platforms[pid]}</span>
              </button>
            );
          })}
        </div>

        {/* 1-Row Fast Input + Submit */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr_auto] gap-2.5 pt-1">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder={t.quickBuilder.titlePlaceholder}
            className={fieldInput}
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
            className={`${fieldInput} font-latin text-left`}
          />
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] hover:bg-[#382217] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.quickBuilder.addNow}</span>
          </motion.button>
        </div>

        {/* Compact Special Cards Bar */}
        <div className="pt-2 border-t border-[#E8DBCD] flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#8C7362]">
            {t.quickBuilder.extraBlocksLabel}:
          </span>
          <button
            type="button"
            onClick={() => addSpecialBlock('featured')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#3E2A20] bg-white border border-[#DCCEC0] rounded-md hover:bg-[#F3E8DC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
            <span>{t.blocks.addFeatured}</span>
          </button>
          {studioMode === 'business' && (
            <button
              type="button"
              onClick={() => addSpecialBlock('business_info')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#3E2A20] bg-white border border-[#DCCEC0] rounded-md hover:bg-[#F3E8DC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5 text-[#7C4D32]" />
              <span>{t.blocks.addHours}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => addSpecialBlock('heading')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#3E2A20] bg-white border border-[#DCCEC0] rounded-md hover:bg-[#F3E8DC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heading className="w-3.5 h-3.5 text-[#8C7362]" />
            <span>{t.blocks.addHeading}</span>
          </button>
        </div>
      </form>

      {/* Business-Only Quick Direct Contact Bar */}
      {studioMode === 'business' && (
        <div className="p-4 rounded-xl bg-white border border-[#E5D8CA] space-y-3">
          <p className="text-xs font-semibold text-[#4A2E20]">
            {t.quickBuilder.quickContactTitle}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="relative">
              <MessageCircle className="w-3.5 h-3.5 text-[#7C4D32] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="tel"
                dir="ltr"
                value={profile.quickContact.whatsapp || ''}
                onChange={(e) => updateQuickContact('whatsapp', e.target.value)}
                placeholder={t.quickBuilder.whatsappPlaceholder}
                className={`${fieldInput} ps-9 font-latin text-left`}
              />
            </div>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-[#7C4D32] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="tel"
                dir="ltr"
                value={profile.quickContact.phone || ''}
                onChange={(e) => updateQuickContact('phone', e.target.value)}
                placeholder={t.quickBuilder.phonePlaceholder}
                className={`${fieldInput} ps-9 font-latin text-left`}
              />
            </div>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#7C4D32] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="url"
                dir="ltr"
                value={profile.quickContact.mapUrl || ''}
                onChange={(e) => updateQuickContact('mapUrl', e.target.value)}
                placeholder={t.quickBuilder.mapPlaceholder}
                className={`${fieldInput} ps-9 font-latin text-left`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Existing Links List */}
      {linkBlocks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-10 px-6 text-center border border-dashed border-[#D5C4B2] rounded-xl bg-[#FAF5EE]"
        >
          <Link2 className="w-7 h-7 text-[#8C7362] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#231914]">
            {t.blocks.emptyTitle}
          </p>
          <p className="text-xs text-[#6E5849] mt-1 mb-4">
            {t.blocks.emptySubtitle}
          </p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={loadStarterPack}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.quickBuilder.loadStarterPack}</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="divide-y divide-[#EDE2D6] border border-[#E5D8CA] rounded-xl bg-white overflow-hidden">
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
                    !block.active ? 'bg-[#FAF5EE] opacity-75' : 'bg-white'
                  }`}
                >
                  {/* Row Header */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FCF8F3] transition-colors">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : block.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#F4EBE0] text-[#4A2E20] flex items-center justify-center shrink-0">
                        {block.type === 'heading' ? (
                          <Heading className="w-4 h-4" />
                        ) : block.type === 'business_info' ? (
                          <Clock className="w-4 h-4" />
                        ) : (
                          <PlatformIcon platform={block.platform} className="w-4 h-4" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#231914] truncate">
                          {block.title || t.blocks.untitled}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#8C7362] truncate mt-0.5">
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

                    {/* Row Controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label="Move up"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] disabled:opacity-30 rounded-md hover:bg-[#F4EBE0] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === linkBlocks.length - 1}
                        aria-label="Move down"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] disabled:opacity-30 rounded-md hover:bg-[#F4EBE0] cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { active: !block.active })}
                        aria-label="Toggle visibility"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-md hover:bg-[#F4EBE0] cursor-pointer"
                      >
                        {block.active ? (
                          <Eye className="w-3.5 h-3.5 text-[#5C3A28]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : block.id)}
                        aria-label="Expand editor"
                        className="p-1.5 text-[#8C7362] hover:text-[#231914] rounded-md hover:bg-[#F4EBE0] cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Inline Form */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="px-4 pb-4 pt-3.5 border-t border-[#EFE5D8] bg-[#FAF5EE] space-y-3.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className={block.type === 'heading' ? 'sm:col-span-2' : ''}>
                            <label className="block text-xs font-semibold text-[#4A382E] mb-1">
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
                              className={fieldInput}
                            />
                          </div>

                          {block.type !== 'heading' && (
                            <div>
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.platformField}
                              </label>
                              <select
                                value={block.platform}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    platform: e.target.value as PlatformId,
                                  })
                                }
                                className={fieldInput}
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
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.urlField}
                              </label>
                              <input
                                type="url"
                                dir="ltr"
                                value={block.url}
                                onChange={(e) => handleUrlChange(block, e.target.value)}
                                placeholder="https://instagram.com/username"
                                className={`${fieldInput} font-latin text-left`}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.subtitleField}
                              </label>
                              <input
                                type="text"
                                value={block.subtitle || ''}
                                onChange={(e) =>
                                  updateBlock(block.id, { subtitle: e.target.value })
                                }
                                placeholder={t.blocks.subtitlePlaceholder}
                                className={fieldInput}
                              />
                            </div>
                          </>
                        )}

                        {block.type === 'featured' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.kickerField}
                              </label>
                              <input
                                type="text"
                                value={block.kicker || ''}
                                onChange={(e) =>
                                  updateBlock(block.id, { kicker: e.target.value })
                                }
                                className={fieldInput}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.cardImageField}
                              </label>
                              <div className="flex items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#231914] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] cursor-pointer whitespace-nowrap">
                                  <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
                                  <span>{t.blocks.changeImage}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => void handleThumbnailUpload(e, block.id)}
                                    className="hidden"
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      thumbnailUrl: ASSET_PATHS.thumbFeaturedReport,
                                    })
                                  }
                                  className="px-2.5 py-2 text-xs text-[#6E5849] hover:text-[#231914] cursor-pointer"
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
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.hoursField}
                              </label>
                              <input
                                type="text"
                                value={block.metaLeft || ''}
                                onChange={(e) =>
                                  updateBlock(block.id, { metaLeft: e.target.value })
                                }
                                placeholder="09:00 – 21:00"
                                className={fieldInput}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#4A382E] mb-1">
                                {t.blocks.branchField}
                              </label>
                              <input
                                type="text"
                                value={block.metaRight || ''}
                                onChange={(e) =>
                                  updateBlock(block.id, { metaRight: e.target.value })
                                }
                                placeholder="Erbil"
                                className={fieldInput}
                              />
                            </div>
                          </div>
                        )}

                        {/* Action Footer */}
                        <div className="pt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6D9CB]">
                          {block.type === 'link' ? (
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4A382E] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(block.highlight)}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    highlight: e.target.checked,
                                  })
                                }
                                className="rounded border-[#DCCEC0] accent-[#4A2E20]"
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
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#6E5849] hover:text-[#231914] rounded-md hover:bg-[#EFE5D8] cursor-pointer"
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
