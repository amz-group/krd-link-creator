import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight, Check } from 'lucide-react';
import { ProfileCategory } from '../types/bio';
import { getTemplatesForLang, ProfileTemplate } from '../data/templates';
import { BIO_THEMES } from '../data/themes';
import { AppLang, LANG_META, Translations } from '../i18n/translations';

interface TemplatesGalleryProps {
  lang: AppLang;
  t: Translations;
  onApplyTemplate: (template: ProfileTemplate, asNewPage: boolean) => void;
}

type FilterOption = 'all' | ProfileCategory;

const FILTER_IDS: FilterOption[] = ['all', 'creator', 'media', 'business', 'agency'];

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  lang,
  t,
  onApplyTemplate,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const isRtl = LANG_META[lang].dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  const templates = useMemo(() => getTemplatesForLang(lang), [lang]);

  const visibleTemplates =
    filter === 'all'
      ? templates
      : templates.filter((tpl) => tpl.profile.category === filter);

  const handleSelect = (tpl: ProfileTemplate, asNewPage: boolean) => {
    onApplyTemplate(tpl, asNewPage);
    setAppliedId(tpl.templateId);
    window.setTimeout(() => setAppliedId(null), 1600);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E5D8CA]">
        <div>
          <p className="text-xs font-medium text-[#8C7362] mb-1.5">
            {t.templates.kicker}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] tracking-tight">
            {t.templates.title}
          </h1>
          <p className="text-sm text-[#6E5849] mt-2 max-w-2xl leading-relaxed">
            {t.templates.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFE5D8] rounded-lg overflow-x-auto shrink-0">
          {FILTER_IDS.map((id) => {
            const active = filter === id;
            const label = id === 'all' ? t.templates.all : t.categories[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FFFDF9] text-[#231914] shadow-xs font-semibold'
                    : 'text-[#6E5849] hover:text-[#231914]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Templates Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleTemplates.map((tpl, idx) => {
          const theme = BIO_THEMES[tpl.profile.themeId];
          const isJustApplied = appliedId === tpl.templateId;
          const num = String(idx + 1).padStart(2, '0');
          return (
            <motion.article
              key={tpl.templateId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className="flex flex-col bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl overflow-hidden transition-shadow hover:shadow-md"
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A120D]/85 via-[#1A120D]/35 to-transparent" />

                <div className="absolute bottom-4 inset-x-4 flex items-end gap-3.5 text-white">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-white/80 bg-[#2C1E16] shrink-0">
                    <img
                      src={tpl.profile.avatarUrl}
                      alt={tpl.profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#E8D7C5] truncate">
                      {tpl.audienceTag} · {tpl.profile.location}
                    </p>
                    <h2 className="font-editorial text-xl font-bold leading-snug truncate">
                      {tpl.profile.displayName}
                    </h2>
                    <p className="text-xs text-white/75 truncate">
                      {tpl.profile.roleTitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* Body Copy & Actions */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8C7362] mb-2">
                    <span className="font-medium text-[#231914]">
                      <span className="font-mono-num text-[#8C7362] me-1.5">{num}.</span>
                      {tpl.templateTitle}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {t.templates.blocksCount(tpl.profile.blocks.length)}
                    </span>
                  </div>
                  <p className="text-sm text-[#6E5849] leading-relaxed">
                    {tpl.templateDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#EFE5D8]">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => handleSelect(tpl, true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isJustApplied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.templates.applied}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.templates.useAsNew}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </>
                    )}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => handleSelect(tpl, false)}
                    className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-medium text-[#4A382E] bg-white border border-[#DCCEC0] rounded-lg hover:bg-[#F5ECE2] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.templates.replaceCurrent}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
