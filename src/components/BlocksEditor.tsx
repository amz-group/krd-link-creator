import React, { useState } from 'react';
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
    'w-full px-3 py-2 text-sm bg-white border border-[#D8D1C3] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#1B365D]';

  return (
    <div className="space-y-6">
      {/* Header & Quick Add Row */}
      <div className="pb-4 border-b border-[#EAE4D8]">
        <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
          {t.blocks.title}
        </h2>
        <p className="text-xs text-[#57534E] mt-1 mb-4">
          {t.blocks.subtitle}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => addBlock('link')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.blocks.addLink}</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('featured')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#1B365D]" />
            <span>{t.blocks.addFeatured}</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('business_info')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5 text-[#1B365D]" />
            <span>{t.blocks.addHours}</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('heading')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heading className="w-3.5 h-3.5 text-[#78716C]" />
            <span>{t.blocks.addHeading}</span>
          </button>
        </div>
      </div>

      {/* Blocks Stack */}
      {profile.blocks.length === 0 ? (
        <div className="py-12 px-6 text-center border border-dashed border-[#D6CEBE] rounded-xl bg-[#FAF8F3]">
          <Link2 className="w-7 h-7 text-[#78716C] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#1C1917]">
            {t.blocks.emptyTitle}
          </p>
          <p className="text-xs text-[#57534E] mt-1 mb-4">
            {t.blocks.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={() => addBlock('link')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FDFCFA] bg-[#1B365D] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.blocks.addFirstLink}</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#EAE4D8] border border-[#E2DCD0] rounded-xl bg-white overflow-hidden">
          {profile.blocks.map((block, index) => {
            const isExpanded = expandedId === block.id;
            return (
              <div
                key={block.id}
                className={`transition-colors ${
                  !block.active ? 'bg-[#FAF8F3] opacity-75' : 'bg-white'
                }`}
              >
                {/* Row Header */}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : block.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#F4F0E8] text-[#1C1917] flex items-center justify-center shrink-0">
                      {block.type === 'heading' ? (
                        <Heading className="w-4 h-4" />
                      ) : block.type === 'business_info' ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <PlatformIcon platform={block.platform} className="w-4 h-4" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#1C1917] truncate">
                        {block.title || t.blocks.untitled}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#78716C] truncate mt-0.5">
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
                            <span className="text-[#92400E] font-medium">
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
                      className="p-1.5 text-[#78716C] hover:text-[#1C1917] disabled:opacity-30 rounded-md hover:bg-[#F4F0E8] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(index, 1)}
                      disabled={index === profile.blocks.length - 1}
                      aria-label="Move down"
                      className="p-1.5 text-[#78716C] hover:text-[#1C1917] disabled:opacity-30 rounded-md hover:bg-[#F4F0E8] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBlock(block.id, { active: !block.active })}
                      aria-label="Toggle visibility"
                      className="p-1.5 text-[#78716C] hover:text-[#1C1917] rounded-md hover:bg-[#F4F0E8] cursor-pointer"
                    >
                      {block.active ? (
                        <Eye className="w-3.5 h-3.5 text-[#1B365D]" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : block.id)}
                      aria-label="Expand editor"
                      className="p-1.5 text-[#78716C] hover:text-[#1C1917] rounded-md hover:bg-[#F4F0E8] cursor-pointer"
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
                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#EFEAE0] bg-[#FAF8F4] space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className={block.type === 'heading' ? 'sm:col-span-2' : ''}>
                        <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
                            {t.blocks.cardImageField}
                          </label>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D8D1C3] rounded-lg hover:bg-[#F7F4EE] cursor-pointer whitespace-nowrap">
                              <ImageIcon className="w-3.5 h-3.5 text-[#1B365D]" />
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
                              className="px-2.5 py-2 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                          <label className="block text-xs font-semibold text-[#44403C] mb-1">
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
                    <div className="pt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E0D4]">
                      {block.type === 'link' ? (
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#44403C] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(block.highlight)}
                            onChange={(e) =>
                              updateBlock(block.id, {
                                highlight: e.target.checked,
                              })
                            }
                            className="rounded border-[#D8D1C3] text-[#1B365D] focus:ring-[#1B365D]"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] rounded-md hover:bg-[#ECE7DC] cursor-pointer"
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
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
