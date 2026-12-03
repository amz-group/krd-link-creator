import React, { useState } from 'react';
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
  Plus,
  Trash2,
} from 'lucide-react';
import { BioBlock, BioProfile, BlockType, PlatformId } from '../types/bio';
import { ASSET_PATHS } from '../data/templates';
import { detectPlatformFromUrl } from '../utils/share';
import { compressImageFile } from '../services/bioService';
import { PlatformIcon } from './PlatformIcon';
import { AppLang, Translations } from '../i18n/translations';

interface BlocksEditorProps {
  profile: BioProfile;
  lang: AppLang;
  t: Translations;
  onChange: (updated: BioProfile) => void;
}

const PLATFORM_IDS: PlatformId[] = [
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

export const BlocksEditor: React.FC<BlocksEditorProps> = ({
  profile,
  lang,
  t,
  onChange,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    profile.blocks[0]?.id || null
  );

  const commitBlocks = (blocks: BioBlock[]) => {
    onChange({
      ...profile,
      blocks,
      updatedAt: new Date().toISOString(),
    });
  };

  const addBlock = (type: BlockType) => {
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    let newBlock: BioBlock;

    if (type === 'featured') {
      newBlock = {
        id,
        type: 'featured',
        kicker:
          lang === 'ku'
            ? 'تازەترین بڵاوکراوە'
            : lang === 'ar'
              ? 'أحدث منشور'
              : 'Featured Publication',
        title:
          lang === 'ku'
            ? 'ناونیشانی ڕاپۆرت، توێژینەوە یان ڤیدیۆی تایبەت'
            : lang === 'ar'
              ? 'عنوان التقرير أو الدراسة أو الفيديو المميز'
              : 'Featured Paper, Report, or Video Title',
        subtitle:
          lang === 'ku'
            ? 'کلیک بکە بۆ بینینی دەق یان ڤیدیۆی تەواو'
            : lang === 'ar'
              ? 'اضغط للمشاهدة أو القراءة الكاملة'
              : 'Click to view full manuscript or video',
        url: 'https://youtube.com',
        platform: 'youtube',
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
              : 'Main Campus or Office Building, Floor 2',
        metaLeft:
          lang === 'ku'
            ? 'شەممە – پێنجشەممە ٠٩:٠٠ – ١٨:٠٠'
            : lang === 'ar'
              ? 'السبت – الخميس ٠٩:٠٠ – ١٨:٠٠'
              : 'Mon – Thu · 09:00 – 17:00',
        metaRight: profile.location || 'Erbil',
        url: 'https://maps.google.com',
        platform: 'maps',
        active: true,
      };
    } else if (type === 'heading') {
      newBlock = {
        id,
        type: 'heading',
        title: t.blocks.defaultNewHeading,
        url: '',
        platform: 'website',
        active: true,
      };
    } else {
      newBlock = {
        id,
        type: 'link',
        title: t.blocks.defaultNewLink,
        subtitle: '',
        url: 'https://',
        platform: 'website',
        active: true,
      };
    }

    commitBlocks([newBlock, ...profile.blocks]);
    setExpandedId(id);
  };

  const updateBlock = (id: string, patch: Partial<BioBlock>) => {
    commitBlocks(
      profile.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b))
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
    if (target < 0 || target >= profile.blocks.length) return;
    const next = [...profile.blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    commitBlocks(next);
  };

  const duplicateBlock = (block: BioBlock, index: number) => {
    const copy: BioBlock = {
      ...block,
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: `${block.title} (${t.studio.copy})`,
    };
    const next = [...profile.blocks];
    next.splice(index + 1, 0, copy);
    commitBlocks(next);
    setExpandedId(copy.id);
  };

  const deleteBlock = (id: string) => {
    commitBlocks(profile.blocks.filter((b) => b.id !== id));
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

  const fieldInput =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28] focus:ring-2 focus:ring-[#5C3A28]/14 transition-colors';

  return (
    <div className="space-y-6">
      {/* Header & Quick Add Row */}
      <div className="pb-5 border-b border-[#E5D8CA]">
        <h2 className="font-editorial text-2xl font-bold text-[#231914]">
          {t.blocks.title}
        </h2>
        <p className="text-xs text-[#6E5849] mt-1 mb-5 leading-relaxed">
          {t.blocks.subtitle}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => addBlock('link')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.blocks.addLink}</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => addBlock('featured')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#231914] bg-[#FFFDF9] border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#7C4D32]" />
            <span>{t.blocks.addFeatured}</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => addBlock('business_info')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#231914] bg-[#FFFDF9] border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5 text-[#7C4D32]" />
            <span>{t.blocks.addHours}</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => addBlock('heading')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#231914] bg-[#FFFDF9] border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heading className="w-3.5 h-3.5 text-[#8C7362]" />
            <span>{t.blocks.addHeading}</span>
          </motion.button>
        </div>
      </div>

      {/* Blocks Stack */}
      {profile.blocks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-12 px-6 text-center border border-dashed border-[#D5C4B2] rounded-xl bg-[#FAF5EE]"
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
            onClick={() => addBlock('link')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.blocks.addFirstLink}</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="divide-y divide-[#EDE2D6] border border-[#E5D8CA] rounded-xl bg-white overflow-hidden">
          <AnimatePresence initial={false}>
            {profile.blocks.map((block, index) => {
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
                        disabled={index === profile.blocks.length - 1}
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
                                {PLATFORM_IDS.map((p) => (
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
                                placeholder="09:00 – 17:00"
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
