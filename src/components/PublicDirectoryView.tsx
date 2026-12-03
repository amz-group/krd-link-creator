import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight, BadgeCheck, Globe, Search } from 'lucide-react';
import { BioProfile, ProfileCategory } from '../types/bio';
import { fetchPublicDirectory } from '../services/bioService';
import { AppLang, LANG_META, Translations } from '../i18n/translations';

interface PublicDirectoryViewProps {
  lang: AppLang;
  t: Translations;
  onOpenPublicHandle: (handle: string) => void;
  onStartCreating: () => void;
}

type FilterCat = 'all' | ProfileCategory;

const FILTER_IDS: FilterCat[] = ['all', 'creator', 'media', 'business', 'agency'];

export const PublicDirectoryView: React.FC<PublicDirectoryViewProps> = ({
  lang,
  t,
  onOpenPublicHandle,
  onStartCreating,
}) => {
  const [pages, setPages] = useState<BioProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FilterCat>('all');

  const isRtl = LANG_META[lang].dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicDirectory(36)
      .then((res) => {
        if (!active) return;
        setPages(res);
        setHasError(false);
      })
      .catch(() => {
        if (!active) return;
        setHasError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pages.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [pages, search, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5D8CA]">
        <div>
          <p className="text-xs font-medium text-[#8C7362] mb-1.5">
            {t.directory.kicker}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#231914] tracking-tight">
            {t.directory.title}
          </h1>
          <p className="text-sm text-[#6E5849] mt-2 max-w-2xl leading-relaxed">
            {t.directory.subtitle}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onStartCreating}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{t.directory.publishYours}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </motion.button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C7362] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.directory.searchPlaceholder}
            className="w-full ps-10 pe-3.5 py-2.5 text-sm bg-white border border-[#DCCEC0] rounded-lg text-[#231914] placeholder:text-[#A48E7B] focus:outline-none focus:border-[#5C3A28]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFE5D8] rounded-lg overflow-x-auto shrink-0">
          {FILTER_IDS.map((id) => {
            const active = category === id;
            const label = id === 'all' ? t.directory.all : t.categories[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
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

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 rounded-xl bg-[#FFFDF9] border border-[#E5D8CA] p-5 animate-pulse space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#EFE5D8]" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#EFE5D8] rounded w-2/3" />
                  <div className="h-3 bg-[#F4EBE0] rounded w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-[#F4EBE0] rounded w-full" />
              <div className="h-3 bg-[#F4EBE0] rounded w-4/5" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && hasError && (
        <div className="p-8 bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl text-center">
          <p className="text-sm text-[#991B1B] font-medium">{t.directory.errorLoad}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !hasError && filtered.length === 0 && (
        <div className="p-12 bg-[#FFFDF9] border border-dashed border-[#D5C4B2] rounded-xl text-center space-y-3">
          <Globe className="w-8 h-8 text-[#8C7362] mx-auto" />
          <h2 className="font-editorial text-xl font-bold text-[#231914]">
            {pages.length === 0
              ? t.directory.emptyFirstTitle
              : t.directory.emptySearchTitle}
          </h2>
          <p className="text-xs text-[#6E5849] max-w-md mx-auto leading-relaxed">
            {pages.length === 0
              ? t.directory.emptyFirstDesc
              : t.directory.emptySearchDesc}
          </p>
          {pages.length === 0 && (
            <button
              type="button"
              onClick={onStartCreating}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FFFDF9] bg-[#4A2E20] rounded-lg hover:bg-[#382217] cursor-pointer"
            >
              <span>{t.directory.createFirstBtn}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Populated Directory Grid */}
      {!loading && !hasError && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, idx) => (
            <motion.button
              key={p.handle}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.24) }}
              whileHover={{ y: -2 }}
              type="button"
              onClick={() => onOpenPublicHandle(p.handle)}
              className="group text-start p-5 bg-[#FFFDF9] border border-[#E5D8CA] rounded-xl hover:border-[#7C4D32]/70 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F4EBE0] border border-[#DCCEC0] shrink-0">
                      {p.avatarUrl ? (
                        <img
                          src={p.avatarUrl}
                          alt={p.displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-[#8C7362]">
                          {p.displayName.slice(0, 1) || 'K'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-editorial text-lg font-bold text-[#231914] truncate">
                          {p.displayName}
                        </span>
                        {p.verified && (
                          <BadgeCheck className="w-4 h-4 text-[#7C4D32] shrink-0" />
                        )}
                      </div>
                      <p dir="ltr" className="text-xs font-latin text-[#8C7362] truncate text-start">
                        @{p.handle}
                      </p>
                    </div>
                  </div>
                  <ArrowIcon
                    className={`w-4 h-4 text-[#8C7362] group-hover:text-[#4A2E20] shrink-0 transition-transform group-hover:-translate-y-0.5 ${
                      isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                    }`}
                  />
                </div>

                {p.roleTitle && (
                  <p className="mt-3 text-xs font-medium text-[#3A281E] line-clamp-1">
                    {p.roleTitle}
                  </p>
                )}
                {p.bio && (
                  <p className="mt-1.5 text-xs text-[#6E5849] leading-relaxed line-clamp-2">
                    {p.bio}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#EFE5D8] flex items-center justify-between gap-2 text-xs text-[#8C7362]">
                <span className="truncate">
                  {t.categories[p.category]}
                  {p.location ? ` · ${p.location}` : ''}
                </span>
                <span className="tabular-nums shrink-0">
                  {t.directory.linksCount(
                    p.blocks.filter((b) => b.active && b.type !== 'heading').length
                  )}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
};
