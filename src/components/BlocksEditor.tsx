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
import { ASSET_PATHS, PLATFORM_LABELS } from '../data/templates';
import { detectPlatformFromUrl } from '../utils/share';
import { compressImageFile } from '../services/bioService';
import { PlatformIcon } from './PlatformIcon';

interface BlocksEditorProps {
  profile: BioProfile;
  onChange: (updated: BioProfile) => void;
}

const BLOCK_TYPE_NAMES: Record<BlockType, string> = {
  link: 'لینک',
  featured: 'کارتی میدیایی',
  business_info: 'کاتی کار و ناونیشان',
  heading: 'سەردێڕی بەش',
};

export const BlocksEditor: React.FC<BlocksEditorProps> = ({
  profile,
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
        kicker: 'تازەترین بەرهەم',
        title: 'ناونیشانی ڕاپۆرت، ڤیدیۆ یان پڕۆژەی تایبەت',
        subtitle: 'کلیک بکە بۆ بینینی وردەکاری تەواو',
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
        title: 'کاتی کارکردن و ناونیشان',
        subtitle: 'شەقامی سەرەکی، نهۆمی دووەم',
        metaLeft: 'شەممە – پێنجشەممە ٠٩:٠٠ – ١٨:٠٠',
        metaRight: profile.location || 'هەولێر',
        url: 'https://maps.google.com',
        platform: 'maps',
        active: true,
      };
    } else if (type === 'heading') {
      newBlock = {
        id,
        type: 'heading',
        title: 'بەشی نوێ',
        url: '',
        platform: 'website',
        active: true,
      };
    } else {
      newBlock = {
        id,
        type: 'link',
        title: 'لینکێکی نوێ',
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
      title: `${block.title} (کۆپی)`,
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

  return (
    <div className="space-y-6">
      {/* Add New Block Toolbar */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-1">
          لینک و بلۆکەکانی پەڕە
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          لینکی سۆشیاڵ میدیا، ڕاپۆرتی تایبەت، مینۆ یان زانیاری کارەکانت زیاد بکە و ڕێکیان بخە.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => addBlock('link')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>لینکی نوێ</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('featured')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-teal-700" />
            <span>کارتی میدیایی</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('business_info')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            <span>کاتی کارکردن</span>
          </button>

          <button
            type="button"
            onClick={() => addBlock('heading')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heading className="w-3.5 h-3.5 text-slate-500" />
            <span>سەردێڕی بەش</span>
          </button>
        </div>
      </div>

      {/* Blocks Stack */}
      {profile.blocks.length === 0 ? (
        <div className="py-12 px-6 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50">
          <Link2 className="w-7 h-7 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-800">
            هیچ لینکێک لەم پەڕەیەدا نییە
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            بە دوگمەی سەرەوە یەکەم لینک یان کارتی میدیایی خۆت دروست بکە.
          </p>
          <button
            type="button"
            onClick={() => addBlock('link')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>زیادکردنی یەکەم لینک</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {profile.blocks.map((block, index) => {
            const isExpanded = expandedId === block.id;
            return (
              <div
                key={block.id}
                className={`transition-colors ${
                  !block.active ? 'bg-slate-50/75 opacity-75' : 'bg-white'
                }`}
              >
                {/* Compact Row Header */}
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : block.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-right cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      {block.type === 'heading' ? (
                        <Heading className="w-4 h-4" />
                      ) : block.type === 'business_info' ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <PlatformIcon platform={block.platform} className="w-4 h-4" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {block.title || 'بێ ناونیشان'}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate mt-0.5">
                        <span>{BLOCK_TYPE_NAMES[block.type]}</span>
                        {block.type !== 'heading' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{PLATFORM_LABELS[block.platform]}</span>
                          </>
                        )}
                        {!block.active && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-medium">شاردراوەتەوە</span>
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
                      aria-label="بردنە سەرەوە"
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-md hover:bg-slate-100 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(index, 1)}
                      disabled={index === profile.blocks.length - 1}
                      aria-label="بردنە خوارەوە"
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded-md hover:bg-slate-100 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBlock(block.id, { active: !block.active })}
                      aria-label={block.active ? 'شاردنەوە' : 'پیشاندان'}
                      title={block.active ? 'شاردنەوە' : 'پیشاندان'}
                      className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      {block.active ? (
                        <Eye className="w-3.5 h-3.5 text-teal-700" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : block.id)}
                      aria-label="کردنەوەی دەستکاری"
                      className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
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
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/40 space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className={block.type === 'heading' ? 'sm:col-span-2' : ''}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {block.type === 'heading' ? 'ناونیشانی بەش' : 'ناونیشانی سەرەکی'}
                        </label>
                        <input
                          type="text"
                          value={block.title}
                          onChange={(e) =>
                            updateBlock(block.id, { title: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                        />
                      </div>

                      {block.type !== 'heading' && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            سەکۆ / ئایکۆن
                          </label>
                          <select
                            value={block.platform}
                            onChange={(e) =>
                              updateBlock(block.id, {
                                platform: e.target.value as PlatformId,
                              })
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                          >
                            {(Object.keys(PLATFORM_LABELS) as PlatformId[]).map((p) => (
                              <option key={p} value={p}>
                                {PLATFORM_LABELS[p]}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {block.type !== 'heading' && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            بەستەر (URL)
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            value={block.url}
                            onChange={(e) => handleUrlChange(block, e.target.value)}
                            placeholder="https://instagram.com/username"
                            className="w-full px-3 py-2 text-sm font-latin bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700 text-left"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            وەسفی کورت (ئارەزوومەندانە)
                          </label>
                          <input
                            type="text"
                            value={block.subtitle || ''}
                            onChange={(e) =>
                              updateBlock(block.id, { subtitle: e.target.value })
                            }
                            placeholder="وردەکاری یان کورتەیەک لە ژێر ناونیشانەکە..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                          />
                        </div>
                      </>
                    )}

                    {block.type === 'featured' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            تێبینی سەرەوە (بۆ نموونە: ڕاپۆرتی تایبەت · ١٠ خولەک)
                          </label>
                          <input
                            type="text"
                            value={block.kicker || ''}
                            onChange={(e) =>
                              updateBlock(block.id, { kicker: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            وێنەی کارت
                          </label>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap">
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>گۆڕینی وێنە</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleThumbnailUpload(e, block.id)}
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
                              className="px-2.5 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              وێنەی ئامادە
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {block.type === 'business_info' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            کاتی کارکردن
                          </label>
                          <input
                            type="text"
                            value={block.metaLeft || ''}
                            onChange={(e) =>
                              updateBlock(block.id, { metaLeft: e.target.value })
                            }
                            placeholder="ڕۆژانە ٠٩:٠٠ – ٢٢:٠٠"
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            ناوچە یان لق
                          </label>
                          <input
                            type="text"
                            value={block.metaRight || ''}
                            onChange={(e) =>
                              updateBlock(block.id, { metaRight: e.target.value })
                            }
                            placeholder="سلێمانی"
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                          />
                        </div>
                      </div>
                    )}

                    {/* Action Footer inside expanded editor */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70">
                      {block.type === 'link' ? (
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(block.highlight)}
                            onChange={(e) =>
                              updateBlock(block.id, {
                                highlight: e.target.checked,
                              })
                            }
                            className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                          />
                          <span>لینکی سەرەکی و جیاواز (Highlight)</span>
                        </label>
                      ) : (
                        <span />
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => duplicateBlock(block, index)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-200/60 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>لەبەرگرتنەوە</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlock(block.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 rounded-md hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>سڕینەوە</span>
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
