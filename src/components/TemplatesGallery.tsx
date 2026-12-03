import React, { useState } from 'react';
import { ArrowUpLeft, Check } from 'lucide-react';
import { ProfileCategory } from '../types/bio';
import { PROFILE_TEMPLATES, ProfileTemplate } from '../data/templates';
import { BIO_THEMES } from '../data/themes';

interface TemplatesGalleryProps {
  onApplyTemplate: (template: ProfileTemplate, asNewPage: boolean) => void;
}

type FilterOption = 'all' | ProfileCategory;

const FILTERS: Array<{ id: FilterOption; label: string }> = [
  { id: 'all', label: 'هەموو قاڵبەکان' },
  { id: 'media', label: 'میدیاکاران و ڕۆژنامەنووسان' },
  { id: 'business', label: 'خاوەن کار و بڕاند' },
  { id: 'agency', label: 'ئەجێنسی و ستۆدیۆ' },
];

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  onApplyTemplate,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const visibleTemplates =
    filter === 'all'
      ? PROFILE_TEMPLATES
      : PROFILE_TEMPLATES.filter((t) => t.profile.category === filter);

  const handleSelect = (tpl: ProfileTemplate, asNewPage: boolean) => {
    onApplyTemplate(tpl, asNewPage);
    setAppliedId(tpl.templateId);
    window.setTimeout(() => setAppliedId(null), 1600);
  };

  return (
    <div className="space-y-8">
      {/* Header & Interactive Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            قاڵبە ئامادەکان بۆ خاوەن کار و میدیاکاران
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            بە یەک کلیک دەست پێ بکە — هەموو قاڵبەکان بە شێوازی پیشەیی ڕێکخراون و دەتوانیت هەموو نووسین، وێنە و ڕەنگەکانیان بە تەواوی بگۆڕیت.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto shrink-0">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleTemplates.map((tpl) => {
          const theme = BIO_THEMES[tpl.profile.themeId];
          const isJustApplied = appliedId === tpl.templateId;
          return (
            <article
              key={tpl.templateId}
              className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              {/* Visual Cover + Profile Snippet */}
              <div className={`relative h-44 overflow-hidden ${theme.pageBg}`}>
                {tpl.profile.coverUrl ? (
                  <img
                    src={tpl.profile.coverUrl}
                    alt={tpl.templateTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                <div className="absolute bottom-4 right-4 left-4 flex items-end gap-3.5 text-white">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-white/80 bg-slate-800 shrink-0">
                    <img
                      src={tpl.profile.avatarUrl}
                      alt={tpl.profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-white/80 truncate">
                      {tpl.audienceTag} · {tpl.profile.location}
                    </p>
                    <h2 className="text-base font-bold leading-snug truncate">
                      {tpl.profile.displayName}
                    </h2>
                    <p className="text-xs text-white/75 truncate">
                      {tpl.profile.roleTitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* Body Copy & Actions */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                    <span>{tpl.templateTitle}</span>
                    <span className="tabular-nums">
                      {tpl.profile.blocks.length} بلۆکی ئامادە
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tpl.templateDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleSelect(tpl, true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isJustApplied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>کرایەوە لە دروستکەر</span>
                      </>
                    ) : (
                      <>
                        <span>دروستکردنی پەڕە بەم قاڵبە</span>
                        <ArrowUpLeft className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect(tpl, false)}
                    className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    گۆڕینی پەڕەی ئێستا
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
